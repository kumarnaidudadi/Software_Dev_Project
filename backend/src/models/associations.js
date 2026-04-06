/**
 * Model Associations
 * Defines all Sequelize model relationships
 * Follows the DRY principle by centralizing relationship definitions
 */

const setupAssociations = () => {
  // Lazy require to avoid circular dependencies
  const User = require('./User');
  const Role = require('./Role');
  const Permission = require('./Permission');
  const Order = require('./Order');
  const WorkflowStage = require('./WorkflowStage');
  const WorkflowHistory = require('./WorkflowHistory');
  const AuditLog = require('./AuditLog');
  const Vendor = require('./Vendor');
  const Location = require('./Location');

  // User-Role Association (Many-to-One)
  User.belongsTo(Role, { 
    foreignKey: 'roleId', 
    as: 'role',
    onDelete: 'RESTRICT',
  });
  Role.hasMany(User, { 
    foreignKey: 'roleId', 
    as: 'users' 
  });

  // Role-Permission Association (Many-to-Many)
  Role.belongsToMany(Permission, { 
    through: 'RolePermissions', 
    as: 'permissions',
    foreignKey: 'roleId',
    otherKey: 'permissionId',
    timestamps: false,
  });
  Permission.belongsToMany(Role, { 
    through: 'RolePermissions', 
    as: 'roles',
    foreignKey: 'permissionId',
    otherKey: 'roleId',
    timestamps: false,
  });

  // Order Associations
  Order.belongsTo(User, { 
    foreignKey: 'responsibleUserId', 
    as: 'responsibleUser',
    onDelete: 'SET NULL',
  });
  User.hasMany(Order, { 
    foreignKey: 'responsibleUserId', 
    as: 'orders' 
  });

  Order.belongsTo(Vendor, { 
    foreignKey: 'vendorId', 
    as: 'vendor',
    onDelete: 'SET NULL',
  });
  Vendor.hasMany(Order, { 
    foreignKey: 'vendorId', 
    as: 'orders' 
  });

  Order.belongsTo(Location, { 
    foreignKey: 'locationId', 
    as: 'location',
    onDelete: 'SET NULL',
  });
  Location.hasMany(Order, { 
    foreignKey: 'locationId', 
    as: 'orders' 
  });

  // WorkflowHistory Associations
  WorkflowHistory.belongsTo(Order, { 
    foreignKey: 'orderId', 
    as: 'order',
    onDelete: 'CASCADE',
  });
  Order.hasMany(WorkflowHistory, { 
    foreignKey: 'orderId', 
    as: 'workflowHistory' 
  });

  WorkflowHistory.belongsTo(WorkflowStage, { 
    foreignKey: 'stageId', 
    as: 'stage',
    onDelete: 'RESTRICT',
  });
  WorkflowStage.hasMany(WorkflowHistory, { 
    foreignKey: 'stageId', 
    as: 'history' 
  });

  WorkflowHistory.belongsTo(User, { 
    foreignKey: 'changedBy', 
    as: 'changedByUser',
    onDelete: 'SET NULL',
  });
  User.hasMany(WorkflowHistory, { 
    foreignKey: 'changedBy', 
    as: 'workflowChanges' 
  });

  // AuditLog Associations
  AuditLog.belongsTo(User, { 
    foreignKey: 'userId', 
    as: 'user',
    onDelete: 'SET NULL',
  });
  User.hasMany(AuditLog, { 
    foreignKey: 'userId', 
    as: 'auditLogs' 
  });
};

module.exports = setupAssociations;
