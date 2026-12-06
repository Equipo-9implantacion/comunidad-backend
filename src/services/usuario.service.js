const usuarios = require('../models/usuario.model');
const AppError = require('../utils/AppError');

async function crear({ usuario, clave, rol, id_voceria, id_calle }) {
  if (!['administrador', 'vocero'].includes(rol))
    throw new AppError(400, 'Rol inválido');
  if (rol === 'vocero' && (!id_voceria || !id_calle))
    throw new AppError(400, 'El vocero necesita vocería y calle');
  try {
    await usuarios.crear({
      usuario, clave, rol,
      id_voceria: rol === 'vocero' ? id_voceria : null,
      id_calle: rol === 'vocero' ? id_calle : null,
    });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Ese usuario ya existe');
    throw e;
  }
}

async function alternarActivo(idParam, idQuienPide) {
  if (Number(idParam) === idQuienPide)
    throw new AppError(400, 'No puedes desactivarte a ti mismo');
  await usuarios.alternarActivo(idParam);
}

async function cambiarVoceria(id, id_voceria) {
  if (!id_voceria) throw new AppError(400, 'Falta la vocería');
  await usuarios.cambiarVoceria(id, id_voceria);
}

async function cambiarMiClave(id_usuario, actual, nueva) {
  if (!actual || !nueva) throw new AppError(400, 'Completa todos los campos');
  if (nueva.length < 4)
    throw new AppError(400, 'La clave nueva debe tener al menos 4 caracteres');
  if (!(await usuarios.claveCoincide(id_usuario, actual)))
    throw new AppError(400, 'La clave actual es incorrecta');
  await usuarios.cambiarClave(id_usuario, nueva);
}

async function restablecerClave(id, nueva) {
  if (!nueva || nueva.length < 4)
    throw new AppError(400, 'La clave debe tener al menos 4 caracteres');
  const cambiadas = await usuarios.restablecerClaveVocero(id, nueva);
  if (cambiadas === 0) throw new AppError(404, 'Vocero no encontrado');
}

module.exports = { crear, alternarActivo, cambiarVoceria, cambiarMiClave, restablecerClave };
