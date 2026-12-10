const ah = require('../utils/asyncHandler');
const censo = require('../models/censo.model');
const censoService = require('../services/censo.service');
const { comunidadDe, calleFiltro } = require('../utils/alcance');

exports.listarViviendas = ah(async (req, res) => {
  res.json(await censo.listarViviendas(
    comunidadDe(req.user), calleFiltro(req.user), req.query.calle
  ));
});

exports.crearVivienda = ah(async (req, res) => {
  await censoService.crearVivienda(req.user, req.body);
  res.status(201).json({ ok: true });
});

exports.listarHabitantes = ah(async (req, res) => {
  res.json(await censo.listarHabitantes(
    req.query.vivienda, comunidadDe(req.user), calleFiltro(req.user)
  ));
});

exports.crearHabitante = ah(async (req, res) => {
  await censoService.crearHabitante(req.user, req.body);
  res.status(201).json({ ok: true });
});
