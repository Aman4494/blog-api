const AppError = require('../utils/AppError');

/**
 * Translates known Mongoose/JWT error types into a friendly AppError.
 */
const handleCastErrorDB = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return new AppError(`Duplicate value: '${value}' for field '${field}'. Please use another value.`, 400);
};

const handleValidationErrorDB = (err) => {
  const messages = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Invalid input data: ${messages.join('. ')}`, 400);
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: 'error',
    message: err.message,
    stack: err.stack,
    error: err,
  });
};

const sendErrorProd = (err, res) => {
  // Only leak details of errors we trust (operational, expected errors)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }
  // Unknown/programming error: don't leak details to the client
  console.error('UNEXPECTED ERROR 💥', err);
  res.status(500).json({
    status: 'error',
    message: 'Something went wrong on our end.',
  });
};

/**
 * Global error-handling middleware.
 * Must be registered LAST, after all routes, since Express
 * identifies error-handling middleware by its 4 arguments.
 */
module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === 'development') {
    return sendErrorDev(err, res);
  }

  // Clone and normalize known Mongoose error types in production
  let error = { ...err, message: err.message, isOperational: err.isOperational };

  if (err.name === 'CastError') error = handleCastErrorDB(err);
  if (err.code === 11000) error = handleDuplicateFieldsDB(err);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(err);
  if (err.name === 'JsonWebTokenError') error = new AppError('Invalid token. Please log in again.', 401);
  if (err.name === 'TokenExpiredError') error = new AppError('Your token has expired. Please log in again.', 401);

  sendErrorProd(error, res);
};
