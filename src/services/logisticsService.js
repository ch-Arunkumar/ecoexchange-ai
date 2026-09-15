import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/logistics`;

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
      throw new Error(data.message || 'Logistics request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const logisticsService = {
  async getShipments() {
    return await request('/shipments', { method: 'GET' });
  },

  async optimizeRoute(data) {
    return await request('/routes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async schedulePickup(data) {
    return await request('/schedule', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(status) {
    return await request('/status', {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

export default logisticsService;
