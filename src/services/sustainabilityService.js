import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/sustainability`;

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
      throw new Error(data.message || 'Sustainability API request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const sustainabilityService = {
  async getDashboard() {
    return await request('/dashboard', { method: 'GET' });
  },

  async getCompanyImpact(id) {
    return await request(`/company/${id}`, { method: 'GET' });
  },

  async getPlatformImpact() {
    return await request('/platform', { method: 'GET' });
  },

  async getReportById(id) {
    return await request(`/report/${id}`, { method: 'GET' });
  },

  async generateReport() {
    return await request('/generate-report', { method: 'POST' });
  },
};

export default sustainabilityService;
