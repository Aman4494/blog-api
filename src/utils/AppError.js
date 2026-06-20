/**
 * Custom error class for predictable, "operational" errors
 * (e.g. validation failures, not-found resources, auth failures).
 * Lets the global error handler distinguish these from
 * unexpected programming errors/bugs.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
