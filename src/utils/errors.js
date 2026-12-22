class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
const notFound = (what) => new AppError(`${what} no encontrado/a`, 404);
module.exports = { AppError, notFound };
