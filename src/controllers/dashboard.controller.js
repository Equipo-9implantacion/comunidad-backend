const ah = require('../utils/asyncHandler');
const dashboardService = require('../services/dashboard.service');

exports.resumen = ah(async (req, res) => {
  res.json(await dashboardService.resumen(req.user));
});
