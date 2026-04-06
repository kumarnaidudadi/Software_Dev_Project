/**
 * Dashboard Controller
 * Handles dashboard and reporting requests
 */

const dashboardService = require('../services/DashboardService');
const { HTTP_STATUS } = require('../config/constants');

class DashboardController {
  async getOperationalDashboard(req, res, next) {
    try {
      const dashboard = await dashboardService.getOperationalDashboard();

      return res.status(HTTP_STATUS.OK).json({
        message: 'Dashboard data retrieved',
        dashboard,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDepartmentStats(req, res, next) {
    try {
      const { department } = req.params;

      if (!department) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          error: 'Department required',
          code: HTTP_STATUS.BAD_REQUEST,
        });
      }

      const stats = await dashboardService.getDepartmentStats(department);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Department statistics retrieved',
        stats,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDelayedOrdersAnalysis(req, res, next) {
    try {
      const analysis = await dashboardService.getDelayedOrdersAnalysis();

      return res.status(HTTP_STATUS.OK).json({
        message: 'Delayed orders analysis retrieved',
        analysis,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAuditTrailReport(req, res, next) {
    try {
      const filters = {
        entityType: req.query.entityType,
        actionType: req.query.actionType,
        userId: req.query.userId,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      };

      const auditLogs = await dashboardService.getAuditTrailReport(filters);

      return res.status(HTTP_STATUS.OK).json({
        message: 'Audit trail report generated',
        auditLogs,
        count: auditLogs.length,
        code: HTTP_STATUS.OK,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
