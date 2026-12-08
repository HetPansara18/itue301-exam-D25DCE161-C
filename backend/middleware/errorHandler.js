module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((entry) => entry.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier' });
  }
  console.error('Request failed:', error);
  return res.status(500).json({ success: false, message: 'Internal server error' });
};
