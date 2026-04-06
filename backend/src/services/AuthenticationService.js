/**
 * Authentication Service - Sequelize Version
 * Handles user authentication logic
 * Follows Single Responsibility: Only handles authentication
 * Follows Dependency Inversion: Depends on abstractions (models)
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const AuditLog = require('../models/AuditLog');

class AuthenticationService {
  /**
   * Register a new user
   */
  async registerUser(userData) {
    try {
      const existingUser = await User.findOne({ where: { email: userData.email } });

      if (existingUser) {
        throw new Error('Email already registered');
      }

      const role = await Role.findByPk(userData.roleId);
      if (!role) {
        throw new Error('Invalid role');
      }

      const user = await User.create({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        passwordHash: userData.password,
        roleId: userData.roleId,
      });

      // Audit log
      await AuditLog.create({
        userId: null,
        userName: 'System',
        actionType: 'CREATE',
        entityType: 'User',
        entityId: user.id,
        entityName: user.name,
        newValues: { email: user.email, role: userData.roleId },
      });

      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login user and generate JWT token
   */
  async loginUser(email, password) {
    try {
      const user = await User.findOne({
        where: { email },
        include: { model: Role, as: 'role' },
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      const passwordMatch = await user.comparePassword(password);

      if (!passwordMatch) {
        throw new Error('Invalid credentials');
      }

      if (!user.isActive) {
        throw new Error('User account is inactive');
      }

      user.lastLogin = new Date();
      await user.save();

      const token = this.generateToken(user);

      // Audit log
      await AuditLog.create({
        userId: user.id,
        userName: user.name,
        actionType: 'LOGIN',
        entityType: 'User',
        entityId: user.id,
        entityName: user.email,
        status: 'SUCCESS',
      });

      return {
        token,
        user: user.toJSON(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate JWT token
   */
  generateToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role?.name,
    };

    return jwt.sign(payload, process.env.JWT_SECRET || 'your_jwt_secret', {
      expiresIn: process.env.JWT_EXPIRY || '7d',
    });
  }

  /**
   * Verify token validity
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * Change user password
   */
  async changePassword(userId, oldPassword, newPassword) {
    try {
      const user = await User.findByPk(userId);

      if (!user) {
        throw new Error('User not found');
      }

      const passwordMatch = await user.comparePassword(oldPassword);

      if (!passwordMatch) {
        throw new Error('Current password is incorrect');
      }

      user.passwordHash = newPassword;
      await user.save();

      await AuditLog.create({
        userId: userId,
        userName: user.name,
        actionType: 'UPDATE',
        entityType: 'User',
        entityId: userId,
        entityName: user.email,
        previousValues: { passwordChanged: false },
        newValues: { passwordChanged: true },
      });

      return { message: 'Password changed successfully' };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthenticationService();
