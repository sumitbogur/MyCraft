/**
 * Centralized JSON error handler for Express routes.
 */
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[error]', req.method, req.originalUrl, err.message);
  }

  res.status(status).json({
    ok: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && err.stack ? { stack: err.stack } : {}),
  });
};
