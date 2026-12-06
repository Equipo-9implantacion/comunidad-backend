const ah = require('../utils/asyncHandler');
const vocerias = require('../models/voceria.model');

exports.listar = ah(async (req, res) => {
  res.json(await vocerias.listarActivas());
});
