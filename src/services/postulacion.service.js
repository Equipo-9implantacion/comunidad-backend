const crypto = require('crypto');
const { transaccion } = require('../config/db');
const postulaciones = require('../models/postulacion.model');
const usuarios = require('../models/usuario.model');
const AppError = require('../utils/AppError');

async function enviar({ cedula, id_voceria, motivo }) {
  if (!cedula || !id_voceria || !motivo)
    throw new AppError(400, 'Completa todos los campos');

  const h = await postulaciones.buscarHabitantePorCedula(String(cedula).trim());
  if (!h)
    throw new AppError(404, 'Esa cédula no está en el censo. Habla con el vocero de tu calle para que te registre.');
  if (await usuarios.esVoceroOAdmin(h.id_habitante))
    throw new AppError(400, 'Ya tienes un usuario de vocero');
  if (await postulaciones.tienePendiente(h.id_habitante))
    throw new AppError(400, 'Ya tienes una postulación pendiente');

  await postulaciones.crear({ id_habitante: h.id_habitante, id_voceria, motivo });
}

async function aprobar(id, comunidad) {
  try {
    return await transaccion(async db => {
      const post = await postulaciones.obtenerParaAprobar(db, id, comunidad);
      if (!post) throw new AppError(404, 'Postulación no encontrada');
      if (post.estado !== 'pendiente')
        throw new AppError(400, 'Esa postulación ya fue respondida');
      if (!post.id_voceria)
        throw new AppError(400, 'La postulación no tiene vocería');

      const temporal = crypto.randomBytes(3).toString('hex'); // ej: 9f3a1c
      const existente = await usuarios.buscarPorHabitante(db, post.id_habitante);
      let usuario;

      if (existente) {
        if (existente.rol === 'administrador')
          throw new AppError(400, 'Esa persona ya es administrador');
        usuario = existente.usuario;
        await usuarios.convertirEnVocero(db, {
          id_usuario: existente.id_usuario,
          id_comunidad: post.id_comunidad,
          id_voceria: post.id_voceria,
          id_calle: post.id_calle,
          clave: temporal,
        });
      } else {
        usuario = post.cedula;
        await usuarios.crearVocero(db, {
          id_comunidad: post.id_comunidad,
          id_habitante: post.id_habitante,
          id_calle: post.id_calle,
          id_voceria: post.id_voceria,
          usuario,
          clave: temporal,
        });
      }

      await postulaciones.marcarAprobada(db, id);
      return { usuario, clave: temporal };
    });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Ya existe un usuario con ese nombre');
    throw e;
  }
}

module.exports = { enviar, aprobar };
