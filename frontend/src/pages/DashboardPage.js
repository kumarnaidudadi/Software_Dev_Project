/**
 * Dashboard Page Component
 * Displays operational dashboard with key metrics
 * SRS Requirement: "Leadership can quickly see operational status"
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/useAuth';
import { dashboardAPI } from '../services/apiService';
import '../styles/Dashboard.css';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await dashboardAPI.getOperationalDashboard();
        setDashboard(response.data.dashboard);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!dashboard) return <div className="error">No data available</div>;

  const { summary, byDepartment, byStatus, recentOrders } = dashboard;

  return (
    <div className="dashboard-container">
      <h1>Operational Dashboard</h1>
      <p className="welcome-text">Welcome back, {user?.name}!</p>

      <div className="dashboard-grid">
        <div className="metric-card">
          <div className="metric-header">
            <h3>Total Orders</h3>
          </div>
          <div className="metric-value">{summary.totalOrders}</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Pending Orders</h3>
          </div>
          <div className="metric-value">{summary.pendingOrders}</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Delayed Orders</h3>
          </div>
          <div className="metric-value" style={{ color: '#ff6b6b' }}>
            {summary.delayedOrders}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Completed Orders</h3>
          </div>
          <div className="metric-value" style={{ color: '#51cf66' }}>
            {summary.completedOrders}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Completion Rate</h3>
          </div>
          <div className="metric-value">{summary.completionRate}%</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Cancelled Orders</h3>
          </div>
          <div className="metric-value">{summary.cancelledOrders}</div>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Orders by Status</h2>
        <div className="status-breakdown">
          {byStatus.map((status) => (
            <div key={status._id} className="status-item">
              <span className="status-name">{status._id}</span>
              <span className="status-count">{status.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Orders by Department</h2>
        <div className="department-breakdown">
          {byDepartment.map((dept) => (
            <div key={dept._id} className="dept-item">
              <span className="dept-name">{dept._id}</span>
              <span className="dept-count">{dept.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Recent Orders</h2>
        <div className="recent-orders-table">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Client</th>
                <th>Status</th>
                <th>Department</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id}>
                  <td>{order.orderId}</td>
                  <td>{order.orderDetails?.clientName || 'N/A'}</td>
                  <td>
                    <span className={`status-badge status-${order.currentStatus}`}>
                      {order.currentStatus}
                    </span>
                  </td>
                  <td>{order.responsibleDepartment}</td>
                  <td>{new Date(order.createdDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
