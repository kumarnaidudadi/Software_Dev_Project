/**
 * Dashboard Routes
 */

const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/DashboardController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/rbacMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Get operational dashboard (Management, Senior Leadership, Admin)
router.get(
  '/operational',
  authorizeRole('Management', 'Admin'),
  dashboardController.getOperationalDashboard
);

// Get department statistics (Department heads, Managers, Admin)
router.get(
  '/department/:department',
  authorizeRole('Operations', 'Warehouse', 'Transport', 'Finance', 'Management', 'Admin'),
  dashboardController.getDepartmentStats
);

// Get delayed orders analysis (Management, Operations, Admin)
router.get(
  '/delayed-orders',
  authorizeRole('Management', 'Operations', 'Admin'),
  dashboardController.getDelayedOrdersAnalysis
);

// Get audit trail report (Finance, Admin)
router.get(
  '/audit-trail',
  authorizeRole('Finance', 'Admin'),
  dashboardController.getAuditTrailReport
);

module.exports = router;
