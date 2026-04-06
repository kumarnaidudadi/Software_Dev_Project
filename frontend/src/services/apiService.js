/**
 * API Service
 * Handles all HTTP requests to backend
 * Follows Single Responsibility: Only manages API communication
 * Follows Dependency Inversion: Abstracts HTTP layer
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  changePassword: (passwordData) => api.post('/auth/change-password', passwordData),
};

// Order API
export const orderAPI = {
  getAll: (filters) => api.get('/orders', { params: filters }),
  getById: (orderId) => api.get(`/orders/${orderId}`),
  create: (orderData) => api.post('/orders', orderData),
  updateStatus: (orderId, statusData) => api.put(`/orders/${orderId}/status`, statusData),
  markDelayed: (orderId, delayData) => api.put(`/orders/${orderId}/delayed`, delayData),
  cancel: (orderId, cancelData) => api.put(`/orders/${orderId}/cancel`, cancelData),
  getWorkflowHistory: (orderId) => api.get(`/orders/${orderId}/workflow-history`),
};

// Dashboard API
export const dashboardAPI = {
  getOperationalDashboard: () => api.get('/dashboard/operational'),
  getDepartmentStats: (department) => api.get(`/dashboard/department/${department}`),
  getDelayedOrdersAnalysis: () => api.get('/dashboard/delayed-orders'),
  getAuditTrail: (filters) => api.get('/dashboard/audit-trail', { params: filters }),
};

export default api;
