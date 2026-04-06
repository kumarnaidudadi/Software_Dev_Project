/**
 * Error Handling Middleware
 * Centralizes error handling following SOLID principles
 * Single Responsibility: Only handles errors
 */

const { HTTP_STATUS } = require('../config/constants');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');

    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: 'Validation error',
      details: messages,
      code: HTTP_STATUS.BAD_REQUEST,
    });
  }

  if (err.name === 'CastError') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      error: 'Invalid ID format',
      code: HTTP_STATUS.BAD_REQUEST,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(HTTP_STATUS.CONFLICT).json({
      error: `${field} already exists`,
      code: HTTP_STATUS.CONFLICT,
    });
  }

  return res.status(err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    error: err.message || 'Internal server error',
    code: err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
  });
};

module.exports = {
  errorHandler,
};
