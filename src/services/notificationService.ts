import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/notifications`;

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
      throw new Error(data.message || 'Notification service request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export const notificationService = {
  async getNotifications() {
    return await request('', { method: 'GET' });
  },

  async markAllRead() {
    return await request('/read-all', { method: 'POST' });
  },

  async markAllAsRead() {
    return await request('/read-all', { method: 'POST' });
  },

  async markRead(id: string | number) {
    return await request(`/${id}/read`, { method: 'PATCH' });
  },

  async markAsRead(id: string | number) {
    return await request(`/${id}/read`, { method: 'PATCH' });
  },

  async markUnread(id: string | number) {
    return await request(`/${id}/unread`, { method: 'PATCH' });
  },

  async clearAllRead() {
    return await request('/clear-read', { method: 'DELETE' });
  },

  async deleteNotification(id: string | number) {
    return await request(`/${id}`, { method: 'DELETE' });
  },

  async createNotification(data: Record<string, any>) {
    return await request('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export default notificationService;
