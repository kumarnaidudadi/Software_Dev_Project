/**
 * Authentication Middleware
 * Handles JWT token validation
 * Follows Single Responsibility: Only validates tokens
 */

const jwt = require('jsonwebtoken');
const { HTTP_STATUS } = require('../config/constants');

const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        error: 'Access token required',
        code: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', (err, user) => {
      if (err) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          error: 'Invalid or expired token',
          code: HTTP_STATUS.FORBIDDEN,
        });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      error: 'Authentication error',
      code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
};

module.exports = {
  authenticateToken,
};
