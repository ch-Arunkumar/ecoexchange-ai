import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/materials`;

const request = async <T = any>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const token = localStorage.getItem('accessToken');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Waste service request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export const wasteService = {
  async getMaterials(params?: Record<string, any>) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return await request(queryString, { method: 'GET' });
  },

  async getMyListings() {
    return await request('/my', { method: 'GET' });
  },

  async getMaterial(id: string | number) {
    return await request(`/${id}`, { method: 'GET' });
  },

  async createMaterial(data: Record<string, any>) {
    return await request('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateMaterial(id: string | number, data: Record<string, any>) {
    return await request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id: string | number, status: string) {
    return await request(`/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async verifyImage(payload: Record<string, any>) {
    return await request('/verify-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async verifyListing(id: string | number, payload: Record<string, any> = {}) {
    return await request(`/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getVerification(id: string | number) {
    return await request(`/${id}/verification`, { method: 'GET' });
  },

  async deleteMaterial(id: string | number) {
    return await request(`/${id}`, { method: 'DELETE' });
  },
};

export default wasteService;
