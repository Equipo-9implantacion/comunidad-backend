const ah = require('../utils/asyncHandler');
const censo = require('../models/censo.model');
const censoService = require('../services/censo.service');
<<<<<<< HEAD
const { comunidadDe, calleFiltro } = require('../utils/alcance');

exports.listarViviendas = ah(async (req, res) => {
  res.json(await censo.listarViviendas(
    comunidadDe(req.user), calleFiltro(req.user), req.query.calle
  ));
=======
const { calleFiltro } = require('../utils/alcance');

exports.listarViviendas = ah(async (req, res) => {
  res.json(await censo.listarViviendas(calleFiltro(req.user), req.query.calle));
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
});

exports.crearVivienda = ah(async (req, res) => {
  await censoService.crearVivienda(req.user, req.body);
  res.status(201).json({ ok: true });
});

exports.listarHabitantes = ah(async (req, res) => {
<<<<<<< HEAD
  res.json(await censo.listarHabitantes(
    req.query.vivienda, comunidadDe(req.user), calleFiltro(req.user)
  ));
=======
  res.json(await censo.listarHabitantes(req.query.vivienda, calleFiltro(req.user)));
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
});

exports.crearHabitante = ah(async (req, res) => {
  await censoService.crearHabitante(req.user, req.body);
  res.status(201).json({ ok: true });
});
