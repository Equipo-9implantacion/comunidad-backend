const ah = require('../utils/asyncHandler');
const usuarios = require('../models/usuario.model');
const usuarioService = require('../services/usuario.service');

exports.listar = ah(async (req, res) => {
  res.json(await usuarios.listar());
});

exports.crear = ah(async (req, res) => {
  await usuarioService.crear(req.body);
  res.status(201).json({ ok: true });
});

exports.alternarActivo = ah(async (req, res) => {
  await usuarioService.alternarActivo(req.params.id, req.user.id_usuario);
  res.json({ ok: true });
});

exports.cambiarVoceria = ah(async (req, res) => {
  await usuarioService.cambiarVoceria(req.params.id, req.body.id_voceria);
  res.json({ ok: true });
});

exports.restablecerClave = ah(async (req, res) => {
  await usuarioService.restablecerClave(req.params.id, req.body.nueva);
  res.json({ ok: true });
});

exports.cambiarMiClave = ah(async (req, res) => {
  const { actual, nueva } = req.body;
  await usuarioService.cambiarMiClave(req.user.id_usuario, actual, nueva);
  res.json({ ok: true });
});
