import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/graph`;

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
      throw new Error(data.message || 'Graph request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const graphService = {
  async getFullNetwork() {
    return await request('/network', { method: 'GET' });
  },

  async getCompanyGraph(id) {
    return await request(`/company/${id}`, { method: 'GET' });
  },

  async getMaterialGraph(id) {
    return await request(`/material/${id}`, { method: 'GET' });
  },

  async getCompanyRelations(id) {
    return await request(`/company/${id}/relations`, { method: 'GET' });
  },
};

export default graphService;
