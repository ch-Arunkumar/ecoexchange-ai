import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/matching`;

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
      throw new Error(data.message || 'Matching service request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export const matchingService = {
  async getRecommendations(params?: Record<string, any>) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return await request(`/recommendations${queryString}`, { method: 'GET' });
  },

  async getRequirementMatches(requirementId: string | number) {
    return await request(`/requirements/${requirementId}`, { method: 'GET' });
  },

  async getMaterialMatches(materialId: string | number) {
    return await request(`/materials/${materialId}`, { method: 'GET' });
  },

  async recalculate() {
    return await request('/recalculate', { method: 'POST' });
  },
};

export default matchingService;
