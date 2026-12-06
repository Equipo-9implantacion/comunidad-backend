// Error con código HTTP: lo captura el middleware errorHandler
class AppError extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

module.exports = AppError;
