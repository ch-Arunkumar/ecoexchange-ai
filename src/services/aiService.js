import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/ai`;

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
      throw new Error(data.message || 'AI API request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const aiService = {
  async predictMaterial(id) {
    return await request(`/predict/material/${id}`, { method: 'GET' });
  },

  async predictCompany(id) {
    return await request(`/predict/company/${id}`, { method: 'GET' });
  },

  async getAnalytics() {
    return await request('/analytics', { method: 'GET' });
  },

  async getRecommendations() {
    return await request('/recommendations', { method: 'GET' });
  },

  async getEvaluation() {
    return await request('/evaluation', { method: 'GET' });
  },

  async verifyMaterialImage(payload) {
    return await request('/verify-material-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async trainModel() {
    return await request('/train', { method: 'POST' });
  },

  async getTelemetry() {
    return await request('/telemetry', { method: 'GET' });
  },
};

export default aiService;
