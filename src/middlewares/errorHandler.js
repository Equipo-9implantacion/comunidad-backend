function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

function errorHandler(err, req, res, next) {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err.message);
  res.status(500).json({ error: err.message });
}

module.exports = { notFound, errorHandler };
