import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/simulation`;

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
      throw new Error(data.message || 'Simulation request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const simulationService = {
  async runSimulation(scenario) {
    return await request('/run', {
      method: 'POST',
      body: JSON.stringify({ scenario }),
    });
  },

  async getNetwork() {
    return await request('/network', { method: 'GET' });
  },
};

export default simulationService;
