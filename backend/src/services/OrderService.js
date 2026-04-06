/**
 * Order Service - Sequelize Version
 * Handles all order-related business logic
 * SRS Requirement: Order Management with full audit trail
 */

const Order = require('../models/Order');
const WorkflowHistory = require('../models/WorkflowHistory');
const AuditLog = require('../models/AuditLog');
const { ORDER_STATUS, ACTION_TYPES } = require('../config/constants');

class OrderService {
  /**
   * Create a new order
   */
  async createOrder(orderData, userId, userName) {
    try {
      const order = await Order.create({
        orderDetails: orderData.orderDetails,
        responsibleDepartment: orderData.responsibleDepartment,
        responsibleUserId: orderData.responsibleUserId,
        vendorId: orderData.vendorId,
        locationId: orderData.locationId,
        proposedDeliveryDate: orderData.proposedDeliveryDate,
        currentStatus: ORDER_STATUS.CREATED,
        currentStage: 'Order Intake',
      });

      // Create workflow history entry
      await WorkflowHistory.create({
        orderId: order.id,
        currentStage: 'Order Intake',
        currentStatus: ORDER_STATUS.CREATED,
        changedBy: userId,
        changeReason: 'Order created',
      });

      // Audit log
      await AuditLog.create({
        userId,
        userName,
        actionType: ACTION_TYPES.CREATE,
        entityType: 'Order',
        entityId: order.id,
        entityName: order.id.toString(),
        newValues: orderData,
      });

      return order.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all orders with optional filtering
   */
  async getAllOrders(filters = {}, userId, userRole) {
    try {
      const where = {};

      if (filters.status) {
        where.currentStatus = filters.status;
      }

      if (filters.isDelayed !== undefined) {
        where.isDelayed = filters.isDelayed;
      }

      if (filters.department) {
        where.responsibleDepartment = filters.department;
      }

      // Role-based filtering
      if (userRole === 'Sales') {
        where.currentStatus = { [require('sequelize').Op.in]: [ORDER_STATUS.DISPATCHED, ORDER_STATUS.IN_TRANSIT, ORDER_STATUS.DELIVERED] };
      }

      const orders = await Order.findAll({
        where,
        include: [
          { model: require('../models/User'), as: 'responsibleUser' },
          { model: require('../models/Vendor'), as: 'vendor' },
          { model: require('../models/Location'), as: 'location' },
        ],
        order: [['createdAt', 'DESC']],
      });

      return orders.map(o => o.toJSON());
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId) {
    try {
      const order = await Order.findByPk(orderId, {
        include: [
          { model: require('../models/User'), as: 'responsibleUser' },
          { model: require('../models/Vendor'), as: 'vendor' },
          { model: require('../models/Location'), as: 'location' },
        ],
      });

      if (!order) {
        throw new Error('Order not found');
      }

      return order.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update order status (with audit trail)
   * SRS Requirement: "Silent modifications must not be allowed"
   */
  async updateOrderStatus(orderId, newStatus, userId, userName, changeReason = '') {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Order not found');
      }

      const previousStatus = order.currentStatus;
      const previousStage = order.currentStage;

      // Validate status transition
      const validTransitions = this.getValidStatusTransitions(previousStatus);

      if (!validTransitions.includes(newStatus)) {
        throw new Error(`Cannot transition from ${previousStatus} to ${newStatus}`);
      }

      order.currentStatus = newStatus;
      order.updatedAt = new Date();

      // Update stage if status changed
      if (newStatus === ORDER_STATUS.PROCESSING) {
        order.currentStage = 'Warehouse Planning';
      } else if (newStatus === ORDER_STATUS.IN_TRANSIT || newStatus === ORDER_STATUS.DISPATCHED) {
        order.currentStage = 'Transport Coordination';
      } else if (newStatus === ORDER_STATUS.DELIVERED) {
        order.currentStage = 'Finance Billing';
        order.actualDeliveryDate = new Date();
      }

      await order.save();

      // Create workflow history (mandatory audit trail)
      await WorkflowHistory.create({
        orderId: order.id,
        previousStage,
        currentStage: order.currentStage,
        previousStatus,
        currentStatus: newStatus,
        changedBy: userId,
        changeReason,
      });

      // Audit log
      await AuditLog.create({
        userId,
        userName,
        actionType: ACTION_TYPES.STATUS_CHANGE,
        entityType: 'Order',
        entityId: order.id,
        entityName: order.id.toString(),
        previousValues: { status: previousStatus, stage: previousStage },
        newValues: { status: newStatus, stage: order.currentStage },
      });

      return order.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mark order as delayed
   */
  async markOrderAsDelayed(orderId, delayReason, userId, userName) {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Order not found');
      }

      order.isDelayed = true;
      order.delayReason = delayReason;
      order.currentStatus = ORDER_STATUS.DELAYED;
      order.updatedAt = new Date();

      await order.save();

      // Workflow history
      await WorkflowHistory.create({
        orderId: order.id,
        previousStatus: order.currentStatus,
        currentStatus: ORDER_STATUS.DELAYED,
        changedBy: userId,
        changeReason: `Order marked as delayed: ${delayReason}`,
      });

      // Audit log
      await AuditLog.create({
        userId,
        userName,
        actionType: ACTION_TYPES.UPDATE,
        entityType: 'Order',
        entityId: orderId,
        entityName: order.id.toString(),
        newValues: { isDelayed: true, delayReason },
      });

      return order.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Cancel order with reason
   */
  async cancelOrder(orderId, cancelReason, userId, userName) {
    try {
      const order = await Order.findByPk(orderId);

      if (!order) {
        throw new Error('Order not found');
      }

      if (order.currentStatus === ORDER_STATUS.DELIVERED) {
        throw new Error('Cannot cancel a delivered order');
      }

      const previousStatus = order.currentStatus;
      order.currentStatus = ORDER_STATUS.CANCELLED;
      order.cancelReason = cancelReason;
      order.updatedAt = new Date();

      await order.save();

      // Workflow history
      await WorkflowHistory.create({
        orderId: order.id,
        previousStatus,
        currentStatus: ORDER_STATUS.CANCELLED,
        changedBy: userId,
        changeReason: `Order cancelled: ${cancelReason}`,
      });

      // Audit log
      await AuditLog.create({
        userId,
        userName,
        actionType: ACTION_TYPES.UPDATE,
        entityType: 'Order',
        entityId: orderId,
        entityName: order.id.toString(),
        previousValues: { status: previousStatus },
        newValues: { status: ORDER_STATUS.CANCELLED, cancelReason },
      });

      return order.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get order workflow history
   */
  async getOrderWorkflowHistory(orderId) {
    try {
      const history = await WorkflowHistory.findAll({
        where: { orderId },
        include: [
          { model: require('../models/User'), as: 'changedByUser', attributes: ['id', 'name', 'email'] },
        ],
        order: [['createdAt', 'DESC']],
      });

      return history.map(h => h.toJSON());
    } catch (error) {
      throw error;
    }
  }

  /**
   * Helper: Get valid status transitions
   */
  getValidStatusTransitions(currentStatus) {
    const transitions = {
      [ORDER_STATUS.CREATED]: [ORDER_STATUS.ASSIGNED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.ASSIGNED]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.DISPATCHED, ORDER_STATUS.DELAYED, ORDER_STATUS.CANCELLED],
      [ORDER_STATUS.DISPATCHED]: [ORDER_STATUS.IN_TRANSIT, ORDER_STATUS.DELAYED],
      [ORDER_STATUS.DELAYED]: [ORDER_STATUS.DISPATCHED, ORDER_STATUS.PROCESSING],
      [ORDER_STATUS.IN_TRANSIT]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.DELAYED],
      [ORDER_STATUS.DELIVERED]: [],
      [ORDER_STATUS.CANCELLED]: [],
    };

    return transitions[currentStatus] || [];
  }
}

module.exports = new OrderService();
