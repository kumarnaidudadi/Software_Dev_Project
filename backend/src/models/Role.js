/**
 * Role Model - Sequelize (PostgreSQL)
 * Defines user roles (Operations, Finance, Admin, etc.)
 * Follows Single Responsibility: Only defines role structure
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Role = sequelize.define(
  'Role',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.ENUM(
        'Admin',
        'Operations',
        'Warehouse',
        'Transport',
        'Finance',
        'Sales',
        'Management'
      ),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: 'roles',
  }
);

module.exports = Role;
