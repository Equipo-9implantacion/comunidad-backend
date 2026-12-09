const ah = require('../utils/asyncHandler');
const calles = require('../models/calle.model');
const { calleFiltro } = require('../utils/alcance');

exports.listar = ah(async (req, res) => {
  res.json(await calles.listar(calleFiltro(req.user)));
});

exports.crear = ah(async (req, res) => {
  const { nombre, sector } = req.body;
  await calles.crear(nombre, sector);
  res.status(201).json({ ok: true });
});
