import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/deals`;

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

export const dealService = {
  async getMyDeals() {
    return await request('/my', { method: 'GET' });
  },

  async getAllDeals() {
    return await request('', { method: 'GET' });
  },

  async getDealById(id) {
    return await request(`/${id}`, { method: 'GET' });
  },

  async getDealEsg(id) {
    return await request(`/${id}/esg`, { method: 'GET' });
  },

  async getLogistics(id) {
    return await request(`/${id}/logistics`, { method: 'GET' });
  },

  async createDeal(data) {
    return await request('', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async schedulePickup(id, payload) {
    return await request(`/${id}/schedule-pickup`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async confirmPickup(id) {
    return await request(`/${id}/confirm-pickup`, {
      method: 'PATCH',
    });
  },

  async completeDeal(id) {
    return await request(`/${id}/complete`, {
      method: 'PATCH',
    });
  },

  async updateStatus(id, status) {
    return await request(`/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async updateShipment(id, shipmentStatus) {
    return await request(`/${id}/shipment`, {
      method: 'PATCH',
      body: JSON.stringify({ shipmentStatus }),
    });
  },

  async markReadyForPickup(id) {
    return await request(`/${id}/confirm-pickup`, { method: 'PATCH' });
  },

  async markMaterialReceived(id) {
    return await request(`/${id}/complete`, { method: 'PATCH' });
  },

  async updatePayment(id, paymentStatus) {
    return await request(`/${id}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    });
  },

  // SPRINT 11: Live Pickup Tracking
  async getTracking(id) {
    return await request(`/${id}/tracking`, { method: 'GET' });
  },

  async startTracking(id, initialCoords = null) {
    return await request(`/${id}/tracking/start`, {
      method: 'POST',
      body: JSON.stringify(initialCoords || {}),
    });
  },

  async updateTrackingLocation(id, coords) {
    return await request(`/${id}/tracking/location`, {
      method: 'POST',
      body: JSON.stringify(coords),
    });
  },

  async stopTracking(id) {
    return await request(`/${id}/tracking/stop`, {
      method: 'POST',
    });
  },
};

export default dealService;

