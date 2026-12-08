function notFound(_req, res) { res.status(404).json({ success: false, message: 'Resource not found.', errors: [] }); }
function errorHandler(error, _req, res, _next) {
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  const errors = Array.isArray(error.errors) ? error.errors : (error.name === 'ValidationError' ? Object.values(error.errors || {}).map((item) => item.message) : []);
  res.status(status).json({ success: false, message: status >= 500 ? 'An unexpected server error occurred.' : error.message, errors });
}
module.exports = { notFound, errorHandler };
