const ah = require('../utils/asyncHandler');
const servicios = require('../models/servicio.model');
const servicioService = require('../services/servicio.service');
<<<<<<< HEAD
const { comunidadDe, calleFiltro } = require('../utils/alcance');
=======
const { calleFiltro } = require('../utils/alcance');
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be

exports.listarServicios = ah(async (req, res) => {
  res.json(await servicioService.listarServicios(req.user, req.query.vivienda));
});

exports.crearServicio = ah(async (req, res) => {
  await servicioService.crearServicio(req.user, req.body);
  res.status(201).json({ ok: true });
});

exports.listarNecesidades = ah(async (req, res) => {
  res.json(await servicioService.listarNecesidades(req.user, req.query.vivienda));
});

exports.crearNecesidad = ah(async (req, res) => {
  await servicioService.crearNecesidad(req.user, req.body);
  res.status(201).json({ ok: true });
});

exports.alternarEstado = ah(async (req, res) => {
<<<<<<< HEAD
  await servicios.alternarEstadoNecesidad(
    req.params.id, comunidadDe(req.user), calleFiltro(req.user)
  );
=======
  await servicios.alternarEstadoNecesidad(req.params.id, calleFiltro(req.user));
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  res.json({ ok: true });
});
