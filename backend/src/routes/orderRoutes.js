/**
 * Order Routes
 */

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/OrderController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/rbacMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Get all orders (accessible to all authenticated users, but with role-based filtering)
router.get('/', orderController.getAllOrders);

// Create new order (Operations, Warehouse, Admin)
router.post(
  '/',
  authorizeRole('Operations', 'Warehouse', 'Admin'),
  orderController.createOrder
);

// Get specific order
router.get('/:orderId', orderController.getOrderById);

// Update order status (Operations, Warehouse, Transport, Finance)
router.put(
  '/:orderId/status',
  authorizeRole('Operations', 'Warehouse', 'Transport', 'Finance', 'Admin'),
  orderController.updateOrderStatus
);

// Mark order as delayed (Operations, Transport)
router.put(
  '/:orderId/delayed',
  authorizeRole('Operations', 'Transport', 'Admin'),
  orderController.markOrderAsDelayed
);

// Cancel order (Operations, Admin)
router.put(
  '/:orderId/cancel',
  authorizeRole('Operations', 'Admin'),
  orderController.cancelOrder
);

// Get workflow history (All authenticated users)
router.get('/:orderId/workflow-history', orderController.getOrderWorkflowHistory);

module.exports = router;
