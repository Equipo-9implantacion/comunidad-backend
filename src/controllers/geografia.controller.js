const ah = require('../utils/asyncHandler');
const geo = require('../models/geografia.model');
const AppError = require('../utils/AppError');

const entero = (valor, nombre) => {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, `Falta ${nombre}`);
  return n;
};

exports.estados = ah(async (req, res) => {
  res.json(await geo.estados());
});

exports.municipios = ah(async (req, res) => {
  res.json(await geo.municipios(entero(req.query.estado, 'el estado')));
});

exports.parroquias = ah(async (req, res) => {
  res.json(await geo.parroquias(entero(req.query.municipio, 'el municipio')));
});

exports.comunidades = ah(async (req, res) => {
  res.json(await geo.comunidades(entero(req.query.parroquia, 'la parroquia')));
});

exports.comunidad = ah(async (req, res) => {
  const c = await geo.comunidadPorId(entero(req.params.id, 'la comunidad'));
  if (!c) throw new AppError(404, 'Comunidad no encontrada');
  res.json(c);
});
