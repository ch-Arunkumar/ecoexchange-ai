import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/chat`;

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
      throw new Error(data.message || 'Chat service request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export const chatService = {
  async getConversations() {
    return await request('/conversations', { method: 'GET' });
  },

  async getConversationById(id: string | number) {
    return await request(`/conversations/${id}`, { method: 'GET' });
  },

  async createConversation(targetUserId: string | number) {
    return await request('/conversations', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    });
  },

  async sendMessage(id: string | number, messageData: { content: string; receiverId?: number }) {
    return await request(`/conversations/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  },

  async togglePin(id: string | number) {
    return await request(`/conversations/${id}/pin`, { method: 'PATCH' });
  },

  async toggleArchive(id: string | number) {
    return await request(`/conversations/${id}/archive`, { method: 'PATCH' });
  },

  async deleteConversation(id: string | number) {
    return await request(`/conversations/${id}`, { method: 'DELETE' });
  },

  async updateMessage(messageId: string | number, content: string) {
    return await request(`/messages/${messageId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  },

  async deleteMessage(messageId: string | number) {
    return await request(`/messages/${messageId}`, {
      method: 'DELETE',
    });
  },
};

export default chatService;
