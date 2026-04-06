/**
 * User Model - Sequelize (PostgreSQL)
 * Represents system users (employees)
 * Follows Single Responsibility: Only defines user structure
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcryptjs = require('bcryptjs');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    lastLogin: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: 'users',
  }
);

// Hash password before saving
User.beforeCreate(async (user) => {
  try {
    const salt = await bcryptjs.genSalt(10);
    user.passwordHash = await bcryptjs.hash(user.passwordHash, salt);
  } catch (error) {
    throw error;
  }
});

// Add method to compare passwords
User.prototype.comparePassword = async function (candidatePassword) {
  return await bcryptjs.compare(candidatePassword, this.passwordHash);
};

// Remove password from JSON responses
User.prototype.toJSON = function () {
  const user = this.get();
  delete user.passwordHash;
  return user;
};

module.exports = User;
