const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL = isLocal 
  ? 'http://localhost:5000/api/v1' 
  : 'https://ecoexchange-ai.onrender.com/api/v1';

export const SOCKET_URL = isLocal 
  ? 'http://localhost:5000' 
  : 'https://ecoexchange-ai.onrender.com';

export async function fetchClient<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('accessToken');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    // Don't force a hard redirect for background /me checks — that causes the visible auto-refresh.
    // ProtectedRoute will handle the redirect via React Router when isAuthenticated drops.
    if (!endpoint.includes('/me') && !window.location.pathname.includes('/login')) {
      window.location.replace('/login');
    }
    throw new Error('Session expired or unauthorized. Please log in again.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}
