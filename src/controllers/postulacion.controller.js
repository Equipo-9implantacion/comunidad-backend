const ah = require('../utils/asyncHandler');
const postulaciones = require('../models/postulacion.model');
const postulacionService = require('../services/postulacion.service');
const { comunidadDe } = require('../utils/alcance');

exports.enviar = ah(async (req, res) => {
  await postulacionService.enviar(req.body);
  res.status(201).json({ ok: true });
});

exports.estado = ah(async (req, res) => {
  const cedula = (req.query.cedula || '').trim();
  res.json(cedula ? await postulaciones.estadoPorCedula(cedula) : []);
});

exports.listar = ah(async (req, res) => {
  res.json(await postulaciones.listar(comunidadDe(req.user)));
});

exports.aprobar = ah(async (req, res) => {
  const { usuario, clave } = await postulacionService.aprobar(
    req.params.id, comunidadDe(req.user)
  );
  res.json({ ok: true, usuario, clave });
});

exports.rechazar = ah(async (req, res) => {
  await postulaciones.rechazar(
    req.params.id, req.body.respuesta || null, comunidadDe(req.user)
  );
  res.json({ ok: true });
});
