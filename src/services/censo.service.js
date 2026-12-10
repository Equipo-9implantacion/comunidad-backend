const censo = require('../models/censo.model');
const calles = require('../models/calle.model');
const AppError = require('../utils/AppError');
const { comunidadDe, calleFiltro } = require('../utils/alcance');

async function crearVivienda(user, { id_calle, numero, tipo }) {
  const calle = user.rol === 'vocero' ? user.id_calle : id_calle;
  if (!calle) throw new AppError(400, 'No hay calle asignada');
  if (!(await calles.perteneceAComunidad(calle, comunidadDe(user))))
    throw new AppError(403, 'Esa calle no es de tu comunidad');
  await censo.crearVivienda({ id_calle: calle, numero, tipo, id_usuario: user.id_usuario });
}

async function crearHabitante(user, { id_vivienda, cedula, nombres, fecha_nacimiento }) {
  if (!(await censo.viviendaPermitida(id_vivienda, comunidadDe(user), calleFiltro(user))))
    throw new AppError(403, 'Esa vivienda no es de tu calle');
  try {
    await censo.crearHabitante({ id_vivienda, cedula, nombres, fecha_nacimiento });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Esa cédula ya está registrada');
    throw e;
  }
}

module.exports = { crearVivienda, crearHabitante };
