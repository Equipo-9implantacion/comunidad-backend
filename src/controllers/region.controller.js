const ah = require('../utils/asyncHandler');
const regiones = require('../models/region.model');
const AppError = require('../utils/AppError');
const { regionFiltro } = require('../utils/alcance');

exports.comunidades = ah(async (req, res) => {
  res.json(await regiones.listarComunidades(regionFiltro(req.user)));
});

// ----- Solo superadmin -----
exports.regiones = ah(async (req, res) => {
  res.json(await regiones.listarRegiones());
});

exports.listarRegionales = ah(async (req, res) => {
  res.json(await regiones.listarRegionales());
});

exports.crearRegional = ah(async (req, res) => {
  const { usuario, clave, id_region } = req.body;
  if (!usuario || !clave || !id_region) throw new AppError(400, 'Completa todos los campos');
  if (clave.length < 4) throw new AppError(400, 'La clave debe tener al menos 4 caracteres');
  if (!(await regiones.regionExiste(id_region))) throw new AppError(400, 'Región inválida');
  try {
    await regiones.crearRegional({ usuario, clave, id_region });
  } catch (e) {
    if (e.code === '23505') throw new AppError(400, 'Ese usuario ya existe');
    throw e;
  }
  res.status(201).json({ ok: true });
});

exports.alternarActivoRegional = ah(async (req, res) => {
  const n = await regiones.alternarActivoRegional(req.params.id);
  if (!n) throw new AppError(404, 'Administrador regional no encontrado');
  res.json({ ok: true });
});
