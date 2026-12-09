const crypto = require('crypto');
const { transaccion } = require('../config/db');
const solicitudes = require('../models/solicitud.model');
const AppError = require('../utils/AppError');

async function enviar({ id_parroquia, nombre, solicitante, cedula, contacto, motivo }) {
  nombre = (nombre || '').trim();
  solicitante = (solicitante || '').trim();
  cedula = String(cedula || '').trim();
  if (!id_parroquia || !nombre || !solicitante || !cedula)
    throw new AppError(400, 'Completa parroquia, nombre de la comunidad, tu nombre y tu cédula');
  if (!(await solicitudes.parroquiaExiste(id_parroquia)))
    throw new AppError(400, 'Parroquia inválida');
  if (await solicitudes.comunidadExiste(id_parroquia, nombre))
    throw new AppError(400, 'Ya existe una comunidad con ese nombre en esa parroquia');
  if (await solicitudes.tienePendiente(cedula))
    throw new AppError(400, 'Ya tienes una solicitud pendiente');
  await solicitudes.crear({ id_parroquia, nombre, solicitante, cedula, contacto, motivo });
}

// Aprobar = crear la comunidad + su administrador (usuario = cédula, clave temporal)
async function aprobar(id, region) {
  try {
    return await transaccion(async db => {
      const sol = await solicitudes.obtenerParaAprobar(db, id, region);
      if (!sol) throw new AppError(404, 'Solicitud no encontrada');
      if (sol.estado !== 'pendiente')
        throw new AppError(400, 'Esa solicitud ya fue respondida');

      const id_comunidad = await solicitudes.crearComunidad(db, sol);
      const temporal = crypto.randomBytes(3).toString('hex');
      await solicitudes.crearAdminComunidad(db, {
        id_comunidad, usuario: sol.cedula, clave: temporal,
      });
      await solicitudes.marcarAprobada(db, id, id_comunidad);
      return { id_comunidad, usuario: sol.cedula, clave: temporal };
    });
  } catch (e) {
    if (e.code === '23505') {
      if ((e.constraint || '').includes('usuario'))
        throw new AppError(400, 'Esa cédula ya tiene un usuario en el sistema');
      throw new AppError(400, 'Ya existe una comunidad con ese nombre en esa parroquia');
    }
    throw e;
  }
}

module.exports = { enviar, aprobar };
