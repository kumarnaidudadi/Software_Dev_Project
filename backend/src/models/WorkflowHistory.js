/**
 * WorkflowHistory Model - Sequelize (PostgreSQL)
 * Maintains complete audit trail of order movements through workflow
 * Critical for SRS requirement: "Silent modifications must not be allowed"
 * Follows Single Responsibility and Audit Trail pattern
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WorkflowHistory = sequelize.define(
  'WorkflowHistory',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    previousStage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    currentStage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    previousStatus: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    currentStatus: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    changedByUserId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    changeReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    previousAssigneeId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    newAssigneeId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    timestamps: false,
    underscored: true,
    tableName: 'workflow_history',
    createdAt: false,
    updatedAt: false,
    timestamps: false,
  }
);

WorkflowHistory.beforeCreate((historyRecord) => {
  historyRecord.timestamp = new Date();
});

module.exports = WorkflowHistory;
