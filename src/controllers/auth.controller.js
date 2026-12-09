const ah = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

exports.login = ah(async (req, res) => {
  const { usuario, clave } = req.body;
  res.json(await authService.login(usuario, clave));
});
