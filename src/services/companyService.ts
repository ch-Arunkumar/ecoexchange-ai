import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/companies`;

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
      throw new Error(data.message || 'Company service request failed');
    }
    return data;
  } catch (error: any) {
    const errorMsg = error?.message || (typeof error === 'string' ? error : 'Network error');
    throw new Error(errorMsg);
  }
};

export const companyService = {
  async getCompanies(params?: Record<string, any>) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return await request(queryString, { method: 'GET' });
  },

  async getCompany(id: string | number) {
    return await request(`/${id}`, { method: 'GET' });
  },

  async createCompany(data: Record<string, any>) {
    return await request('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateCompany(id: string | number, data: Record<string, any>) {
    return await request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async verifyCompany(id: string | number, verificationStatus: string) {
    return await request(`/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verificationStatus }),
    });
  },

  async getFacilityLocation() {
    return await request('/facility-location', { method: 'GET' });
  },

  async saveFacilityLocation(data: {
    lat: number;
    lng: number;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  }) {
    return await request('/facility-location', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteCompany(id: string | number) {
    return await request(`/${id}`, { method: 'DELETE' });
  },
};

export default companyService;
