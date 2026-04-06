/**
 * Order Model - Sequelize (PostgreSQL)
 * Represents operational orders moving through the system
 * Follows Single Responsibility and Dependency Inversion
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const { ORDER_STATUS, WORKFLOW_STAGES } = require('../config/constants');

const Order = sequelize.define(
  'Order',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    clientName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    itemDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    destination: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    currentStatus: {
      type: DataTypes.ENUM(...Object.values(ORDER_STATUS)),
      defaultValue: ORDER_STATUS.CREATED,
    },
    currentStage: {
      type: DataTypes.ENUM(...Object.values(WORKFLOW_STAGES)),
      defaultValue: WORKFLOW_STAGES.ORDER_INTAKE,
    },
    responsibleDepartment: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    internalNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    delayReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isDelayed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    cancelReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    proposedDeliveryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    actualDeliveryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: 'orders',
    indexes: [
      { fields: ['currentStatus', 'createdAt'] },
      { fields: ['responsibleDepartment'] },
      { fields: ['isDelayed'] },
    ],
  }
);

module.exports = Order;
