/**
 * Role-Based Access Control Middleware - Sequelize Version
 * Enforces role and permission-based access
 * SRS Requirement: "Role-based access control to ensure users only see relevant data"
 */

const User = require('../models/User');
const Role = require('../models/Role');
const { HTTP_STATUS } = require('../config/constants');

const authorizeRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          error: 'User not authenticated',
          code: HTTP_STATUS.UNAUTHORIZED,
        });
      }

      const user = await User.findByPk(req.user.userId, {
        include: { model: Role, as: 'role' },
      });

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          error: 'User not found',
          code: HTTP_STATUS.NOT_FOUND,
        });
      }

      const userRole = user.role?.name;

      if (!allowedRoles.includes(userRole)) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          error: 'Insufficient permissions for this action',
          code: HTTP_STATUS.FORBIDDEN,
        });
      }

      req.userRole = userRole;
      next();
    } catch (error) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        error: 'Authorization check failed',
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      });
    }
  };
};

const authorizePermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          error: 'User not authenticated',
          code: HTTP_STATUS.UNAUTHORIZED,
        });
      }

      const user = await User.findByPk(req.user.userId, {
        include: {
          model: Role,
          as: 'role',
          include: { model: require('../models/Permission'), through: 'RolePermission' },
        },
      });

      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          error: 'User not found',
          code: HTTP_STATUS.NOT_FOUND,
        });
      }

      const userPermissions = user.role?.permissions?.map((p) => p.code) || [];
      const hasPermission = requiredPermissions.some((perm) => userPermissions.includes(perm));

      if (!hasPermission) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          error: 'You do not have the required permissions',
          code: HTTP_STATUS.FORBIDDEN,
        });
      }

      next();
    } catch (error) {
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        error: 'Permission check failed',
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      });
    }
  };
};

module.exports = {
  authorizeRole,
  authorizePermission,
};
