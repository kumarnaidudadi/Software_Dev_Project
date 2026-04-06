/**
 * WorkflowStage Model - Sequelize (PostgreSQL)
 * Represents operational workflow stages
 * Follows Single Responsibility
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WorkflowStage = sequelize.define(
  'WorkflowStage',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.ENUM(
        'Order Intake',
        'Operations Review',
        'Warehouse Planning',
        'Transport Coordination',
        'Finance Billing'
      ),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    sequenceNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    allowsNonLinearFlow: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: 'workflow_stages',
  }
);

module.exports = WorkflowStage;
