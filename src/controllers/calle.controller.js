const ah = require('../utils/asyncHandler');
const calles = require('../models/calle.model');
<<<<<<< HEAD
const AppError = require('../utils/AppError');
const { comunidadDe, calleFiltro } = require('../utils/alcance');

exports.listar = ah(async (req, res) => {
  res.json(await calles.listar(comunidadDe(req.user), calleFiltro(req.user)));
});

exports.crear = ah(async (req, res) => {
  const nombre = (req.body.nombre || '').trim();
  if (!nombre) throw new AppError(400, 'Falta el nombre de la calle');
  await calles.crear(comunidadDe(req.user), nombre, req.body.sector || null);
=======
const { calleFiltro } = require('../utils/alcance');

exports.listar = ah(async (req, res) => {
  res.json(await calles.listar(calleFiltro(req.user)));
});

exports.crear = ah(async (req, res) => {
  const { nombre, sector } = req.body;
  await calles.crear(nombre, sector);
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  res.status(201).json({ ok: true });
});
