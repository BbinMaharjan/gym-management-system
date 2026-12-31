const env = require('../config/env');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (!env.isProduction) {
    // eslint-disable-next-line no-console
    console.error(err.stack || err);
  } else if (!err.statusCode || err.statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error(
      JSON.stringify({
        level: 'error',
        requestId: req.id,
        message: err.message,
        stack: err.stack,
      })
    );
  }

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large' });
  }

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Uploaded file is too large' });
    }
    return res.status(400).json({ error: err.message || 'File upload error' });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Validation Error', details: messages });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(400).json({ error: `Duplicate value for ${field}` });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  if (err.statusCode && err.statusCode < 500) {
    return res.status(err.statusCode).json({ error: err.message || 'Request failed' });
  }

  if (env.isProduction) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }

  return res.status(err.statusCode || 500).json({
    error: err.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
