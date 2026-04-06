/**
 * Authentication Controller
 * Handles authentication-related HTTP requests
 * Follows Single Responsibility: Only routes authentication requests
 */

const authService = require('../services/AuthenticationService');
const { HTTP_STATUS } = require('../config/constants');

class AuthenticationController {
  async register(req, res, next) {
    try {
      const { name, email, phone, password, roleId } = req.body;

      if (!name || !email || !password || !roleId) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Missing required fields',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const user = await authService.registerUser({
        name,
        email,
        phone,
        password,
        roleId,
      });

      return res.status(HTTP_STATUS.CREATED).json({
        message: 'User registered successfully',
        user,
        code: HTTP_STATUS.CREATED,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Email and password required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const result = await authService.loginUser(email, password);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Login successful',
        token: result.token,
        user: result.user,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user.userId;

      if (!oldPassword || !newPassword) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Old and new password required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const result = await authService.changePassword(userId, oldPassword, newPassword);

      return res.status(HTTP_STATUS.OK).json({
        message: result.message,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthenticationController();
