/**
 * Permission Model - Sequelize (PostgreSQL)
 * Defines system permissions
 * Follows Single Responsibility and Interface Segregation
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Permission = sequelize.define(
  'Permission',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('Orders', 'Workflow', 'Users', 'Reports', 'Audit', 'Settings'),
      allowNull: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: 'permissions',
  }
);

module.exports = Permission;
