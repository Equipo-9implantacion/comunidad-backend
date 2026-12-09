const censo = require('../models/censo.model');
const AppError = require('../utils/AppError');
const { calleFiltro } = require('../utils/alcance');

async function crearVivienda(user, { id_calle, numero, tipo }) {
  const calle = user.rol === 'vocero' ? user.id_calle : id_calle;
  if (!calle) throw new AppError(400, 'No hay calle asignada');
  await censo.crearVivienda({ id_calle: calle, numero, tipo, id_usuario: user.id_usuario });
}

async function crearHabitante(user, { id_vivienda, cedula, nombres, fecha_nacimiento }) {
  if (!(await censo.viviendaPermitida(id_vivienda, calleFiltro(user))))
    throw new AppError(403, 'Esa vivienda no es de tu calle');
  try {
    await censo.crearHabitante({ id_vivienda, cedula, nombres, fecha_nacimiento });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Esa cédula ya está registrada');
    throw e;
  }
}

module.exports = { crearVivienda, crearHabitante };
