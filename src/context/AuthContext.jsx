import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '@/services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken') || null);
  const [loading, setLoading] = useState(false);

  // Synchronize live user profile & avatar directly from PostgreSQL on mount only
  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('accessToken');
    if (token) {
      authService
        .getMe()
        .then((res) => {
          const freshUser = res.data?.user || res.data;
          if (isMounted && freshUser && freshUser.id) {
            setUser((prev) => {
              const updated = { ...(prev || {}), ...freshUser };
              localStorage.setItem('user', JSON.stringify(updated));
              return updated;
            });
          }
        })
        .catch(() => {
          // Token expired or network issue — ProtectedRoute handles redirect
        });
    }
    return () => {
      isMounted = false;
    };
  }, []); // Run once on mount only

  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      const { user: userData, accessToken: token, refreshToken } = res.data;

      setUser(userData);
      setAccessToken(token);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('accessToken', token);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

      return userData;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const res = await authService.register(data);
      return res;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (e) {
      // Continue even if network fails
    } finally {
      setUser(null);
      setAccessToken(null);
      // Cleanly clear all user tokens and cached state
      localStorage.clear();
      sessionStorage.clear();
      setLoading(false);
      // Force actual browser reload to login page
      window.location.replace('/login');
    }
  };

  const updateAuthUser = (updatedData) => {
    setUser((prev) => {
      const next = { ...prev, ...updatedData };
      localStorage.setItem('user', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!user && !!accessToken,
        loading,
        login,
        register,
        logout,
        updateAuthUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
