const servicios = require('../models/servicio.model');
const censo = require('../models/censo.model');
const AppError = require('../utils/AppError');
<<<<<<< HEAD
const { comunidadDe, calleFiltro } = require('../utils/alcance');


async function exigirVivienda(id_vivienda, user) {
  if (!(await censo.viviendaPermitida(id_vivienda, comunidadDe(user), calleFiltro(user))))
=======
const { calleFiltro } = require('../utils/alcance');


async function exigirVivienda(id_vivienda, user) {
  if (!(await censo.viviendaPermitida(id_vivienda, calleFiltro(user))))
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
    throw new AppError(403, 'Esa vivienda no es de tu calle');
}

async function listarServicios(user, vivienda) {
  await exigirVivienda(vivienda, user);
  return servicios.listarServicios(vivienda);
}

async function crearServicio(user, { id_vivienda, tipo }) {
  if (!['gas', 'alimento'].includes(tipo)) throw new AppError(400, 'Tipo inválido');
  await exigirVivienda(id_vivienda, user);
  await servicios.crearServicio({ id_vivienda, id_usuario: user.id_usuario, tipo });
}

async function listarNecesidades(user, vivienda) {
  await exigirVivienda(vivienda, user);
  return servicios.listarNecesidades(vivienda);
}

async function crearNecesidad(user, { id_vivienda, descripcion, id_voceria }) {
  await exigirVivienda(id_vivienda, user);
  await servicios.crearNecesidad({
    id_vivienda,
    id_usuario: user.id_usuario,
    id_voceria: user.rol === 'vocero' ? user.id_voceria : (id_voceria || null),
    descripcion,
  });
}

module.exports = { listarServicios, crearServicio, listarNecesidades, crearNecesidad };
