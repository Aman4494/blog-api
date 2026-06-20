/**
 * Lightweight custom request logger.
 * Morgan (in server.js) handles standard HTTP access logs;
 * this demonstrates how to write your own middleware that
 * logs method, path, status code, and response time.
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`;
    console.log(log);
  });

  next();
};

module.exports = requestLogger;
