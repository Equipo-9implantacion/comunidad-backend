const usuarios = require('../models/usuario.model');
const calles = require('../models/calle.model');
const AppError = require('../utils/AppError');

async function crear(id_comunidad, { usuario, clave, rol, id_voceria, id_calle }) {
  if (!['administrador', 'vocero'].includes(rol))
    throw new AppError(400, 'Rol inválido');
  if (rol === 'vocero' && (!id_voceria || !id_calle))
    throw new AppError(400, 'El vocero necesita vocería y calle');
  if (rol === 'vocero' && !(await calles.perteneceAComunidad(id_calle, id_comunidad)))
    throw new AppError(403, 'Esa calle no es de tu comunidad');
  try {
    await usuarios.crear({
      id_comunidad, usuario, clave, rol,
      id_voceria: rol === 'vocero' ? id_voceria : null,
      id_calle: rol === 'vocero' ? id_calle : null,
    });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Ese usuario ya existe');
    throw e;
  }
}

async function alternarActivo(idParam, idQuienPide, comunidad) {
  if (Number(idParam) === idQuienPide)
    throw new AppError(400, 'No puedes desactivarte a ti mismo');
  await usuarios.alternarActivo(idParam, comunidad);
}

async function cambiarVoceria(id, id_voceria, comunidad) {
  if (!id_voceria) throw new AppError(400, 'Falta la vocería');
  await usuarios.cambiarVoceria(id, id_voceria, comunidad);
}

async function cambiarMiClave(id_usuario, actual, nueva) {
  if (!actual || !nueva) throw new AppError(400, 'Completa todos los campos');
  if (nueva.length < 4)
    throw new AppError(400, 'La clave nueva debe tener al menos 4 caracteres');
  if (!(await usuarios.claveCoincide(id_usuario, actual)))
    throw new AppError(400, 'La clave actual es incorrecta');
  await usuarios.cambiarClave(id_usuario, nueva);
}

async function restablecerClave(id, nueva, comunidad) {
  if (!nueva || nueva.length < 4)
    throw new AppError(400, 'La clave debe tener al menos 4 caracteres');
  const cambiadas = await usuarios.restablecerClaveVocero(id, nueva, comunidad);
  if (cambiadas === 0) throw new AppError(404, 'Vocero no encontrado');
}

module.exports = { crear, alternarActivo, cambiarVoceria, cambiarMiClave, restablecerClave };
