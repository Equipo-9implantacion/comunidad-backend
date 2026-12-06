// Envuelve un controlador async para mandar cualquier error al errorHandler
module.exports = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
