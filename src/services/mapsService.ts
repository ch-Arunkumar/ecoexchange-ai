import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/maps`;

const request = async (endpoint: string, options: RequestInit = {}) => {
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
      throw new Error(data.message || 'Maps API request failed');
    }
    return data;
  } catch (error: any) {
    throw error.message || 'Network error';
  }
};

export interface DistanceResponse {
  distanceKm: number | null;
  distanceText: string;
  durationText?: string | null;
  provider: string;
}

export interface GeocodeResponse {
  lat: number;
  lng: number;
  formattedAddress: string;
  provider: string;
}

export interface MapsStatusResponse {
  configured: boolean;
  provider: string;
  apiKeySet: boolean;
}

export interface ReverseGeocodeResponse {
  lat: number;
  lng: number;
  formattedAddress: string;
  city: string;
  state?: string;
  country?: string;
  postalCode?: string;
  provider: string;
}

export interface PlaceSuggestion {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
  lat?: number;
  lng?: number;
  city?: string;
  state?: string;
  country?: string;
}

export const mapsService = {
  async getStatus(): Promise<{ status: string; data: MapsStatusResponse }> {
    return await request('/status', { method: 'GET' });
  },

  async calculateDistance(
    origin: string,
    destination: string,
    originCoords?: { lat: number; lng: number } | null,
    destinationCoords?: { lat: number; lng: number } | null
  ): Promise<{ status: string; data: DistanceResponse }> {
    return await request('/distance', {
      method: 'POST',
      body: JSON.stringify({
        origin,
        destination,
        originCoords,
        destinationCoords,
      }),
    });
  },

  async geocode(address: string): Promise<{ status: string; data: GeocodeResponse }> {
    return await request(`/geocode?address=${encodeURIComponent(address)}`, { method: 'GET' });
  },

  async reverseGeocode(lat: number, lng: number): Promise<{ status: string; data: ReverseGeocodeResponse }> {
    return await request(`/reverse-geocode?lat=${lat}&lng=${lng}`, { method: 'GET' });
  },

  async searchPlaces(query: string): Promise<{ status: string; data: PlaceSuggestion[] }> {
    return await request(`/search?q=${encodeURIComponent(query)}`, { method: 'GET' });
  },
};

export default mapsService;

