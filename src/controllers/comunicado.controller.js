const ah = require('../utils/asyncHandler');
const comunicados = require('../models/comunicado.model');
const { voceriaFiltro } = require('../utils/alcance');

exports.listarPublicos = ah(async (req, res) => {
  res.json(await comunicados.listarPublicos(req.query.voceria));
});

exports.avisos = ah(async (req, res) => {
  res.json(await comunicados.avisosVigentes());
});

exports.listarPanel = ah(async (req, res) => {
  res.json(await comunicados.listarPanel(voceriaFiltro(req.user)));
});

exports.crear = ah(async (req, res) => {
  const { rol, id_usuario, id_voceria } = req.user;
  const { titulo, contenido, fecha_actividad, urgente } = req.body;
  await comunicados.crear({
    id_usuario,
    id_voceria: rol === 'vocero' ? id_voceria : req.body.id_voceria,
    titulo,
    contenido,
    fecha_actividad,
    urgente: !!urgente,
  });
  res.status(201).json({ ok: true });
});

exports.borrar = ah(async (req, res) => {
  await comunicados.borrar(req.params.id, voceriaFiltro(req.user));
  res.json({ ok: true });
});
