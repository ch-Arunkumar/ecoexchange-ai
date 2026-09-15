import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/auth`;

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

    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && !endpoint.includes('/login') && !endpoint.includes('/register')) {
      // Only force redirect on 401 if this is NOT a background /me check.
      // Background getMe runs on mount — redirecting on it causes the visible "auto-refresh".
      // Instead, silently clear tokens; AuthContext will drop isAuthenticated and ProtectedRoute
      // will navigate to /login via React Router (no hard reload).
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      if (!endpoint.includes('/me') && !window.location.pathname.includes('/login')) {
        window.location.replace('/login');
      }
    }

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }
    return data;
  } catch (error) {
    throw error.message || 'Network error';
  }
};

export const authService = {
  async register(data) {
    return await request('/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async verifyRegistrationOTP(email, otp) {
    return await request('/verify-registration-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  async resendRegistrationOTP(email) {
    return await request('/resend-registration-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async login(credentials) {
    return await request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async logout() {
    try {
      await request('/logout', { method: 'POST' });
    } catch (e) {
      // Ignore logout errors
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  },

  async getMe() {
    return await request('/me', { method: 'GET' });
  },

  async forgotPassword(email) {
    return await request('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async verifyOTP(email, otp) {
    return await request('/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  async verifyResetOTP(email, otp) {
    return await this.verifyOTP(email, otp);
  },

  async resendOTP(email) {
    return await request('/resend-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resendResetOTP(email) {
    return await this.resendOTP(email);
  },

  async resetPassword(resetTokenOrData, maybeNewPassword) {
    let bodyData;
    if (typeof resetTokenOrData === 'object' && resetTokenOrData !== null) {
      bodyData = {
        resetToken: resetTokenOrData.resetToken,
        newPassword: resetTokenOrData.newPassword || resetTokenOrData.password,
      };
    } else {
      bodyData = {
        resetToken: resetTokenOrData,
        newPassword: maybeNewPassword,
      };
    }

    return await request('/reset-password', {
      method: 'POST',
      body: JSON.stringify(bodyData),
    });
  },

  async changePassword(data) {
    return await request('/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async createInitialPassword(data) {
    return await request('/create-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getSecurityProfile() {
    return await request('/security-profile', {
      method: 'GET',
    });
  },

  async generate2FA() {
    return await request('/2fa/generate', {
      method: 'POST',
    });
  },

  async verify2FA(otpToken) {
    return await request('/2fa/verify', {
      method: 'POST',
      body: JSON.stringify({ otpToken }),
    });
  },

  async disable2FA(params = {}) {
    return await request('/2fa/disable', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
};

export default authService;
