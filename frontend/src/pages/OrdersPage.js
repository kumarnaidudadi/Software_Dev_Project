/**
 * Orders Page Component
 * Displays list of orders with filtering and status updates
 * SRS Requirement: "Track order status and workflow"
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/useAuth';
import { orderAPI } from '../services/apiService';
import '../styles/Orders.css';

export const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    department: '',
    isDelayed: false,
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll(filters);
      setOrders(response.data.orders);
      setFilteredOrders(response.data.orders);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newFilters = {
      ...filters,
      [name]: type === 'checkbox' ? checked : value,
    };
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    fetchOrders();
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetails(true);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, {
        newStatus,
        changeReason: 'Status updated from UI',
      });
      fetchOrders();
      setShowDetails(false);
      alert('Order status updated successfully');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  };

  const handleMarkDelayed = async (orderId, delayReason) => {
    try {
      await orderAPI.markDelayed(orderId, { delayReason });
      fetchOrders();
      alert('Order marked as delayed');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to mark as delayed');
    }
  };

  if (loading) return <div className="loading">Loading orders...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="orders-container">
      <h1>Order Management</h1>

      <div className="filters-section">
        <div className="filter-group">
          <label>Status</label>
          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Status</option>
            <option value="Created">Created</option>
            <option value="Assigned">Assigned</option>
            <option value="Processing">Processing</option>
            <option value="Dispatched">Dispatched</option>
            <option value="InTransit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Department</label>
          <select name="department" value={filters.department} onChange={handleFilterChange}>
            <option value="">All Department</option>
            <option value="Operations">Operations</option>
            <option value="Warehouse">Warehouse</option>
            <option value="Transport">Transport</option>
            <option value="Finance">Finance</option>
          </select>
        </div>

        <div className="filter-group">
          <label>
            <input
              type="checkbox"
              name="isDelayed"
              checked={filters.isDelayed}
              onChange={handleFilterChange}
            />
            Only Delayed
          </label>
        </div>

        <button onClick={handleApplyFilters} className="apply-btn">
          Apply Filters
        </button>
      </div>

      <div className="orders-table">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Client</th>
              <th>Status</th>
              <th>Department</th>
              <th>Delayed</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id}>
                <td>{order.orderId}</td>
                <td>{order.orderDetails?.clientName || 'N/A'}</td>
                <td>
                  <span className={`status-badge status-${order.currentStatus}`}>
                    {order.currentStatus}
                  </span>
                </td>
                <td>{order.responsibleDepartment}</td>
                <td>{order.isDelayed ? '⚠ Yes' : 'No'}</td>
                <td>{new Date(order.createdDate).toLocaleDateString()}</td>
                <td>
                  <button
                    onClick={() => handleViewDetails(order)}
                    className="action-btn view-btn"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDetails && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details</h2>
              <button
                className="close-btn"
                onClick={() => setShowDetails(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-group">
                <label>Order ID:</label>
                <span>{selectedOrder.orderId}</span>
              </div>

              <div className="detail-group">
                <label>Client Name:</label>
                <span>{selectedOrder.orderDetails?.clientName || 'N/A'}</span>
              </div>

              <div className="detail-group">
                <label>Current Status:</label>
                <span>{selectedOrder.currentStatus}</span>
              </div>

              <div className="detail-group">
                <label>Current Stage:</label>
                <span>{selectedOrder.currentStage}</span>
              </div>

              <div className="detail-group">
                <label>Department:</label>
                <span>{selectedOrder.responsibleDepartment}</span>
              </div>

              <div className="detail-group">
                <label>Created Date:</label>
                <span>{new Date(selectedOrder.createdDate).toLocaleDateString()}</span>
              </div>

              {selectedOrder.isDelayed && (
                <div className="detail-group">
                  <label>Delay Reason:</label>
                  <span>{selectedOrder.delayReason}</span>
                </div>
              )}

              <div className="modal-actions">
                <button
                  onClick={() => {
                    const reason = prompt('Enter delay reason:');
                    if (reason) {
                      handleMarkDelayed(selectedOrder._id, reason);
                    }
                  }}
                  className="action-btn delay-btn"
                >
                  Mark as Delayed
                </button>

                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleStatusUpdate(selectedOrder._id, e.target.value);
                    }
                  }}
                  defaultValue=""
                  className="action-select"
                >
                  <option value="">Update Status...</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Processing">Processing</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="InTransit">In Transit</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
