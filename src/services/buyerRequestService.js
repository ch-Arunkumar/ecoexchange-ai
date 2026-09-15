import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/buyer-requests`;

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
      throw new Error(data.message || 'Request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const buyerRequestService = {
  async createRequest(data) {
    return await request('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getMyRequests() {
    return await request('/my', { method: 'GET' });
  },

  async getIncomingRequests() {
    return await request('/company', { method: 'GET' });
  },

  async getAllRequests() {
    return await request('', { method: 'GET' });
  },

  async getRequestById(id) {
    return await request(`/${id}`, { method: 'GET' });
  },

  async updateRequest(id, data) {
    return await request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id, updateData) {
    return await request(`/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  },

  async deleteRequest(id) {
    return await request(`/${id}`, { method: 'DELETE' });
  },
};

export default buyerRequestService;
