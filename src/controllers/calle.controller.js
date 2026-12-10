const ah = require('../utils/asyncHandler');
const calles = require('../models/calle.model');
const AppError = require('../utils/AppError');
const { comunidadDe, calleFiltro } = require('../utils/alcance');

exports.listar = ah(async (req, res) => {
  res.json(await calles.listar(comunidadDe(req.user), calleFiltro(req.user)));
});

exports.crear = ah(async (req, res) => {
  const nombre = (req.body.nombre || '').trim();
  if (!nombre) throw new AppError(400, 'Falta el nombre de la calle');
  await calles.crear(comunidadDe(req.user), nombre, req.body.sector || null);
  res.status(201).json({ ok: true });
});
