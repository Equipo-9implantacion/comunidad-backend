const censo = require('../models/censo.model');
<<<<<<< HEAD
const calles = require('../models/calle.model');
const AppError = require('../utils/AppError');
const { comunidadDe, calleFiltro } = require('../utils/alcance');
=======
const AppError = require('../utils/AppError');
const { calleFiltro } = require('../utils/alcance');
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be

async function crearVivienda(user, { id_calle, numero, tipo }) {
  const calle = user.rol === 'vocero' ? user.id_calle : id_calle;
  if (!calle) throw new AppError(400, 'No hay calle asignada');
<<<<<<< HEAD
  if (!(await calles.perteneceAComunidad(calle, comunidadDe(user))))
    throw new AppError(403, 'Esa calle no es de tu comunidad');
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  await censo.crearVivienda({ id_calle: calle, numero, tipo, id_usuario: user.id_usuario });
}

async function crearHabitante(user, { id_vivienda, cedula, nombres, fecha_nacimiento }) {
<<<<<<< HEAD
  if (!(await censo.viviendaPermitida(id_vivienda, comunidadDe(user), calleFiltro(user))))
=======
  if (!(await censo.viviendaPermitida(id_vivienda, calleFiltro(user))))
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
    throw new AppError(403, 'Esa vivienda no es de tu calle');
  try {
    await censo.crearHabitante({ id_vivienda, cedula, nombres, fecha_nacimiento });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Esa cédula ya está registrada');
    throw e;
  }
}

module.exports = { crearVivienda, crearHabitante };
