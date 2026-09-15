import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/payments`;
const COMPANIES_URL = `${API_BASE_URL}/companies`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Payment operation failed');
  }
  return data;
};

export const paymentService = {
  /**
   * Authoritatively select payment method for a deal (DIRECT_UPI or PAY_AT_PICKUP).
   */
  async selectPaymentMethod(dealId, paymentMethod) {
    const res = await fetch(`${API_URL}/select-method`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId, paymentMethod }),
    });
    return handleResponse(res);
  },

  /**
   * Buyer claims direct UPI payment with transaction reference (UTR).
   */
  async claimPayment(dealId, reference, notes = '') {
    const res = await fetch(`${API_URL}/claim`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId, reference, notes }),
    });
    return handleResponse(res);
  },

  /**
   * Manufacturer confirms payment received.
   */
  async confirmPayment(dealId) {
    const res = await fetch(`${API_URL}/confirm`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId }),
    });
    return handleResponse(res);
  },

  /**
   * Manufacturer rejects payment claim.
   */
  async rejectPayment(dealId, reason) {
    const res = await fetch(`${API_URL}/reject`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId, reason }),
    });
    return handleResponse(res);
  },

  /**
   * Get Deal Payment Details and snapshot.
   */
  async getDealPayment(dealId) {
    const res = await fetch(`${API_URL}/deal/${dealId}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  /**
   * Overview metrics (Buyer vs Manufacturer).
   */
  async getOverview() {
    const res = await fetch(`${API_URL}/overview`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  /**
   * Deal transaction history.
   */
  async getTransactions() {
    const res = await fetch(`${API_URL}/transactions`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  /**
   * Direct settlements.
   */
  async getSettlements() {
    const res = await fetch(`${API_URL}/settlements`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  /**
   * Disputes.
   */
  async createDispute(dealId, reason, description, evidenceUrls = []) {
    const res = await fetch(`${API_URL}/disputes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId, reason, description, evidenceUrls }),
    });
    return handleResponse(res);
  },

  async getDisputes() {
    const res = await fetch(`${API_URL}/disputes`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  /**
   * Manufacturer Company Payment Profile (Settings -> Payment Details)
   */
  async getCompanyPaymentDetails() {
    const res = await fetch(`${COMPANIES_URL}/payment-details`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async updateCompanyPaymentDetails(payload) {
    const res = await fetch(`${COMPANIES_URL}/payment-details`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async uploadPaymentQR(file) {
    const token = localStorage.getItem('accessToken');
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${COMPANIES_URL}/payment-details/qr`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    return handleResponse(res);
  },

  async removePaymentQR() {
    const res = await fetch(`${COMPANIES_URL}/payment-details/qr`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  // Pickup Lifecycle & Handover OTP Verification
  async generatePickupOTP(dealId) {
    const res = await fetch(`${API_URL}/pickup/otp/generate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId }),
    });
    return handleResponse(res);
  },

  async confirmVehicleArrival(dealId) {
    const res = await fetch(`${API_URL}/pickup/vehicle-arrival`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId }),
    });
    return handleResponse(res);
  },

  async confirmMaterialLoaded(dealId) {
    const res = await fetch(`${API_URL}/pickup/material-loaded`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId }),
    });
    return handleResponse(res);
  },

  async verifyPickupOTP(dealId, otp) {
    const res = await fetch(`${API_URL}/pickup/otp/verify`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ dealId, otp }),
    });
    return handleResponse(res);
  },
};

export default paymentService;
