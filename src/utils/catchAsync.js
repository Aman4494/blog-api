/**
 * Wraps an async route handler so any thrown error (or rejected promise)
 * is automatically forwarded to Express's error-handling middleware via next().
 * Avoids writing try/catch in every single controller function.
 *
 * Usage: router.get('/', catchAsync(async (req, res) => { ... }));
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = catchAsync;
