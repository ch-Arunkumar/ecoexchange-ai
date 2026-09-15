import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/analytics`;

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
      throw new Error(data.message || 'Analytics request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const analyticsService = {
  async getPlatformKPIs() {
    return await request('/platform', { method: 'GET' });
  },

  async getCompanyAnalytics(id) {
    return await request(`/company/${id}`, { method: 'GET' });
  },

  async getForecasts() {
    return await request('/forecast', { method: 'GET' });
  },

  async getDashboardSummary() {
    return await request('/dashboard-summary', { method: 'GET' });
  },

  async generateReport() {
    return await request('/reports/generate', { method: 'POST' });
  },
};

export default analyticsService;
