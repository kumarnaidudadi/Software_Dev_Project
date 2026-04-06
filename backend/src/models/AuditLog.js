/**
 * AuditLog Model - Sequelize (PostgreSQL)
 * Maintains complete system audit trail for compliance
 * SRS Requirement: "Auditability is essential for dispute resolution"
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AuditLog = sequelize.define(
  'AuditLog',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    userName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    actionType: {
      type: DataTypes.ENUM('CREATE', 'READ', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'EXPORT', 'LOGIN', 'LOGOUT'),
      allowNull: false,
    },
    entityType: {
      type: DataTypes.ENUM('Order', 'User', 'Role', 'Workflow', 'Report'),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entityName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    previousValues: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    newValues: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('SUCCESS', 'FAILURE'),
      defaultValue: 'SUCCESS',
    },
    failureReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    timestamps: false,
    underscored: true,
    tableName: 'audit_logs',
    createdAt: false,
    updatedAt: false,
  }
);

AuditLog.beforeCreate((auditRecord) => {
  auditRecord.timestamp = new Date();
});

module.exports = AuditLog;
