/**
 * Application Constants
 * Centralizes all magic strings and configuration values
 */

const ROLES = {
  ADMIN: 'Admin',
  OPERATIONS: 'Operations',
  WAREHOUSE: 'Warehouse',
  TRANSPORT: 'Transport',
  FINANCE: 'Finance',
  SALES: 'Sales',
  MANAGEMENT: 'Management',
};

const PERMISSIONS = {
  VIEW_ORDERS: 'view_orders',
  CREATE_ORDERS: 'create_orders',
  UPDATE_ORDERS: 'update_orders',
  DELETE_ORDERS: 'delete_orders',
  VIEW_AUDIT_LOG: 'view_audit_log',
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  VIEW_REPORTS: 'view_reports',
  EXPORT_DATA: 'export_data',
};

const WORKFLOW_STAGES = {
  ORDER_INTAKE: 'Order Intake',
  OPERATIONS_REVIEW: 'Operations Review',
  WAREHOUSE_PLANNING: 'Warehouse Planning',
  TRANSPORT_COORDINATION: 'Transport Coordination',
  FINANCE_BILLING: 'Finance Billing',
};

const ORDER_STATUS = {
  CREATED: 'Created',
  ASSIGNED: 'Assigned',
  PROCESSING: 'Processing',
  DISPATCHED: 'Dispatched',
  DELAYED: 'Delayed',
  IN_TRANSIT: 'InTransit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const ACTION_TYPES = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  VIEW: 'VIEW',
  EXPORT: 'EXPORT',
  STATUS_CHANGE: 'STATUS_CHANGE',
};

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

module.exports = {
  ROLES,
  PERMISSIONS,
  WORKFLOW_STAGES,
  ORDER_STATUS,
  ACTION_TYPES,
  HTTP_STATUS,
};
