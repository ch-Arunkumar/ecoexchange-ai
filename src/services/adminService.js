import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/admin`;

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('accessToken');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Admin request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const adminService = {
  async getStats() {
    return await request('/stats', { method: 'GET' });
  },

  async getUsers(search = '') {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return await request(`/users${q}`, { method: 'GET' });
  },

  async updateUserStatus(id, isActive) {
    return await request(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  async getMaterials() {
    return await request('/materials', { method: 'GET' });
  },

  async updateMaterialStatus(id, status) {
    return await request(`/materials/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async getRequests() {
    return await request('/requests', { method: 'GET' });
  },

  async getDeals() {
    return await request('/deals', { method: 'GET' });
  },

  async getAiTelemetry() {
    return await request('/ai/telemetry', { method: 'GET' });
  },

  async getAuditLogs() {
    return await request('/audit-logs', { method: 'GET' });
  },
};

export default adminService;
