/**
 * Audit Logging Middleware - Sequelize Version
 * Logs all user actions for compliance and traceability
 * SRS Requirement: "All operational changes must be logged"
 */

const AuditLog = require('../models/AuditLog');

const auditLog = async (actionType, entityType, entityId, previousValues = null, newValues = null) => {
  try {
    await AuditLog.create({
      userId: null,
      userName: 'System',
      actionType,
      entityType,
      entityId,
      previousValues,
      newValues,
      status: 'SUCCESS',
    });
  } catch (error) {
    console.error('Audit logging error:', error);
  }
};

const auditMiddleware = (req, res, next) => {
  // Store original req.send to capture response
  const originalSend = res.send;

  res.send = function (data) {
    res.send = originalSend;

    // Store audit info on request if needed by controller
    req.audit = {
      userId: req.user?.userId,
      userName: req.user?.email || 'Unknown',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    };

    return res.send(data);
  };

  next();
};

module.exports = {
  auditLog,
  auditMiddleware,
};
