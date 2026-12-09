const ah = require('../utils/asyncHandler');
const solicitudes = require('../models/solicitud.model');
const solicitudService = require('../services/solicitud.service');
const { regionFiltro } = require('../utils/alcance');

// ----- Públicas -----
exports.enviar = ah(async (req, res) => {
  await solicitudService.enviar(req.body);
  res.status(201).json({ ok: true });
});

exports.estado = ah(async (req, res) => {
  const cedula = (req.query.cedula || '').trim();
  res.json(cedula ? await solicitudes.estadoPorCedula(cedula) : []);
});

// ----- Admin regional / superadmin -----
exports.listar = ah(async (req, res) => {
  res.json(await solicitudes.listar(regionFiltro(req.user)));
});

exports.aprobar = ah(async (req, res) => {
  const r = await solicitudService.aprobar(req.params.id, regionFiltro(req.user));
  res.json({ ok: true, ...r });
});

exports.rechazar = ah(async (req, res) => {
  await solicitudes.rechazar(
    req.params.id, req.body.respuesta || null, regionFiltro(req.user)
  );
  res.json({ ok: true });
});
