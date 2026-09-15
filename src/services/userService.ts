import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/users`;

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
      throw new Error(data.message || 'User service request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export const userService = {
  async getUsers(params?: Record<string, any>) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return await request(queryString, { method: 'GET' });
  },

  async getContacts() {
    return await request('/contacts', { method: 'GET' });
  },

  async getUser(id: string | number) {
    return await request(`/${id}`, { method: 'GET' });
  },

  async updateUser(id: string | number, data: Record<string, any>) {
    return await request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async verifyUser(id: string | number, isVerified: boolean) {
    return await request(`/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified }),
    });
  },

  async updateRole(id: string | number, role: string) {
    return await request(`/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  async deactivateUser(id: string | number) {
    return await request(`/${id}`, { method: 'DELETE' });
  },
};

export default userService;
