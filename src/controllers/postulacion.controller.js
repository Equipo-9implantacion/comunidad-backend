const ah = require('../utils/asyncHandler');
const postulaciones = require('../models/postulacion.model');
const postulacionService = require('../services/postulacion.service');
<<<<<<< HEAD
const { comunidadDe } = require('../utils/alcance');
=======
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be

exports.enviar = ah(async (req, res) => {
  await postulacionService.enviar(req.body);
  res.status(201).json({ ok: true });
});

exports.estado = ah(async (req, res) => {
  const cedula = (req.query.cedula || '').trim();
  res.json(cedula ? await postulaciones.estadoPorCedula(cedula) : []);
});

exports.listar = ah(async (req, res) => {
<<<<<<< HEAD
  res.json(await postulaciones.listar(comunidadDe(req.user)));
});

exports.aprobar = ah(async (req, res) => {
  const { usuario, clave } = await postulacionService.aprobar(
    req.params.id, comunidadDe(req.user)
  );
=======
  res.json(await postulaciones.listar());
});

exports.aprobar = ah(async (req, res) => {
  const { usuario, clave } = await postulacionService.aprobar(req.params.id);
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  res.json({ ok: true, usuario, clave });
});

exports.rechazar = ah(async (req, res) => {
<<<<<<< HEAD
  await postulaciones.rechazar(
    req.params.id, req.body.respuesta || null, comunidadDe(req.user)
  );
=======
  await postulaciones.rechazar(req.params.id, req.body.respuesta || null);
>>>>>>> e75c1eff7c4506f077e2fa441990dd6ee95287be
  res.json({ ok: true });
});
