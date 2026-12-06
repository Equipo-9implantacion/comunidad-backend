function notFound(req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

// Los AppError traen su código; cualquier otro error es un 500
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err.message);
  res.status(500).json({ error: err.message });
}

module.exports = { notFound, errorHandler };
