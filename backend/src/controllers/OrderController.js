/**
 * Order Controller
 * Handles order-related HTTP requests
 * Follows Single Responsibility: Routes order requests
 */

const orderService = require('../services/OrderService');
const { HTTP_STATUS } = require('../config/constants');

class OrderController {
  async createOrder(req, res, next) {
    try {
      const orderData = req.body;
      const userId = req.user.userId;
      const userName = req.user.email;

      if (!orderData.orderDetails || !orderData.responsibleDepartment) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Order details and responsible department required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const order = await orderService.createOrder(orderData, userId, userName);

      return res.status(HTTP_STATUS.CREATED).json({
        message: 'Order created successfully',
        order,
        code: HTTP_STATUS.CREATED,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllOrders(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        isDelayed: req.query.isDelayed === 'true',
        department: req.query.department,
      };

      const userId = req.user.userId;
      const userRole = req.userRole;

      const orders = await orderService.getAllOrders(filters, userId, userRole);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Orders retrieved successfully',
        orders,
        count: orders.length,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req, res, next) {
    try {
      const { orderId } = req.params;

      const order = await orderService.getOrderById(orderId);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Order retrieved successfully',
        order,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req, res, next) {
    try {
      const { orderId } = req.params;
      const { newStatus, changeReason } = req.body;
      const userId = req.user.userId;
      const userName = req.user.email;

      if (!newStatus) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'New status required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const order = await orderService.updateOrderStatus(
        orderId,
        newStatus,
        userId,
        userName,
        changeReason
      );

      return res.status(HTTP_STATUS.OK).json({
        message: 'Order status updated successfully',
        order,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async markOrderAsDelayed(req, res, next) {
    try {
      const { orderId } = req.params;
      const { delayReason } = req.body;
      const userId = req.user.userId;
      const userName = req.user.email;

      if (!delayReason) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Delay reason required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const order = await orderService.markOrderAsDelayed(orderId, delayReason, userId, userName);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Order marked as delayed',
        order,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const { cancelReason } = req.body;
      const userId = req.user.userId;
      const userName = req.user.email;

      if (!cancelReason) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Cancel reason required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const order = await orderService.cancelOrder(orderId, cancelReason, userId, userName);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Order cancelled successfully',
        order,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderWorkflowHistory(req, res, next) {
    try {
      const { orderId } = req.params;

      const history = await orderService.getOrderWorkflowHistory(orderId);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Workflow history retrieved',
        history,
        count: history.length,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
