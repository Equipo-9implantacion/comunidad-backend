const ah = require('../utils/asyncHandler');
const comunicados = require('../models/comunicado.model');
<<<<<<< HEAD
const { comunidadDe, voceriaFiltro } = require('../utils/alcance');

// Si no llega ?comunidad= devolvemos lista vacía (la pantalla de inicio la pide al elegir comunidad)
const comunidadQuery = q => {
  const n = Number(q.comunidad);
  return Number.isInteger(n) && n > 0 ? n : null;
};

exports.listarPublicos = ah(async (req, res) => {
  const comunidad = comunidadQuery(req.query);
  res.json(comunidad ? await comunicados.listarPublicos(comunidad, req.query.voceria) : []);
});

exports.avisos = ah(async (req, res) => {
  const comunidad = comunidadQuery(req.query);
  res.json(comunidad ? await comunicados.avisosVigentes(comunidad) : []);
});

exports.listarPanel = ah(async (req, res) => {
  res.json(await comunicados.listarPanel(comunidadDe(req.user), voceriaFiltro(req.user)));
=======
const { voceriaFiltro } = require('../utils/alcance');

exports.listarPublicos = ah(async (req, res) => {
  res.json(await comunicados.listarPublicos(req.query.voceria));
});

exports.avisos = ah(async (req, res) => {
  res.json(await comunicados.avisosVigentes());
});

exports.listarPanel = ah(async (req, res) => {
  res.json(await comunicados.listarPanel(voceriaFiltro(req.user)));
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
});

exports.crear = ah(async (req, res) => {
  const { rol, id_usuario, id_voceria } = req.user;
  const { titulo, contenido, fecha_actividad, urgente } = req.body;
  await comunicados.crear({
<<<<<<< HEAD
    id_comunidad: comunidadDe(req.user),
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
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
<<<<<<< HEAD
  await comunicados.borrar(req.params.id, comunidadDe(req.user), voceriaFiltro(req.user));
=======
  await comunicados.borrar(req.params.id, voceriaFiltro(req.user));
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  res.json({ ok: true });
});
