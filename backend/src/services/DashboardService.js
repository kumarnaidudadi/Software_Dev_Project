/**
 * Dashboard Service - Sequelize Version
 * Generates operational dashboards and reports
 * SRS Requirement: "Real-time operational visibility"
 */

const Order = require('../models/Order');
const AuditLog = require('../models/AuditLog');
const { Op, sequelize } = require('sequelize');
const { ORDER_STATUS } = require('../config/constants');

class DashboardService {
  /**
   * Get operational dashboard data
   */
  async getOperationalDashboard() {
    try {
      const totalOrders = await Order.count();
      const pendingOrders = await Order.count({
        where: { currentStatus: { [Op.in]: ['Created', 'Assigned', 'Processing'] } },
      });
      const delayedOrders = await Order.count({ where: { isDelayed: true } });
      const completedOrders = await Order.count({ where: { currentStatus: 'Delivered' } });
      const cancelledOrders = await Order.count({ where: { currentStatus: 'Cancelled' } });

      const ordersByDepartment = await Order.findAll({
        attributes: [
          'responsibleDepartment',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        group: ['responsibleDepartment'],
        subQuery: false,
        raw: true,
      });

      const ordersByStatus = await Order.findAll({
        attributes: [
          'currentStatus',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        group: ['currentStatus'],
        subQuery: false,
        raw: true,
      });

      const recentOrders = await Order.findAll({
        order: [['createdAt', 'DESC']],
        limit: 10,
        include: [
          { model: require('../models/User'), as: 'responsibleUser', attributes: ['id', 'name', 'email'] },
          { model: require('../models/Vendor'), as: 'vendor', attributes: ['id', 'vendorName'] },
        ],
      });

      return {
        summary: {
          totalOrders,
          pendingOrders,
          delayedOrders,
          completedOrders,
          cancelledOrders,
          completionRate: totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(2) : 0,
        },
        byDepartment: ordersByDepartment,
        byStatus: ordersByStatus,
        recentOrders: recentOrders.map(o => o.toJSON()),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get departmental statistics
   */
  async getDepartmentStats(department) {
    try {
      const total = await Order.count({ where: { responsibleDepartment: department } });

      const byStatus = await Order.findAll({
        where: { responsibleDepartment: department },
        attributes: [
          'currentStatus',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        group: ['currentStatus'],
        subQuery: false,
        raw: true,
      });

      const delayedCount = await Order.count({
        where: { responsibleDepartment: department, isDelayed: true },
      });

      const avgDeliveryTime = await Order.findOne({
        where: { responsibleDepartment: department, currentStatus: 'Delivered' },
        attributes: [
          [
            sequelize.fn('AVG', sequelize.literal('(EXTRACT(EPOCH FROM ("actualDeliveryDate" - "createdAt"))/86400)')),
            'avgDays',
          ],
        ],
        raw: true,
      });

      return {
        total: [{ count: total }],
        byStatus,
        delayedCount: [{ count: delayedCount }],
        avgDeliveryTime: [avgDeliveryTime],
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get delayed orders analysis
   */
  async getDelayedOrdersAnalysis() {
    try {
      const delayedOrders = await Order.findAll({
        where: { isDelayed: true },
        include: [
          { model: require('../models/User'), as: 'responsibleUser', attributes: ['id', 'name', 'email'] },
          { model: require('../models/Vendor'), as: 'vendor', attributes: ['id', 'vendorName'] },
        ],
        order: [['updatedAt', 'DESC']],
        limit: 20,
      });

      const delayReasons = await Order.findAll({
        where: { isDelayed: true },
        attributes: [
          'delayReason',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        ],
        group: ['delayReason'],
        subQuery: false,
        order: [[sequelize.literal('count'), 'DESC']],
        raw: true,
      });

      return {
        totalDelayed: delayedOrders.length,
        orders: delayedOrders.map(o => o.toJSON()),
        reasons: delayReasons,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate audit trail report
   */
  async getAuditTrailReport(filters = {}, limit = 100) {
    try {
      const where = {};

      if (filters.entityType) {
        where.entityType = filters.entityType;
      }

      if (filters.actionType) {
        where.actionType = filters.actionType;
      }

      if (filters.userId) {
        where.userId = filters.userId;
      }

      if (filters.startDate && filters.endDate) {
        where.createdAt = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate),
        };
      }

      const auditLogs = await AuditLog.findAll({
        where,
        order: [['createdAt', 'DESC']],
        limit,
        include: [{ model: require('../models/User'), as: 'user', attributes: ['id', 'name', 'email'] }],
      });

      return auditLogs.map(log => log.toJSON());
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new DashboardService();
