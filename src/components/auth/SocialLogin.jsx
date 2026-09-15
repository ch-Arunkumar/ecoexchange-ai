import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '@/services/api';

export const SocialLogin = ({ loading = false, selectedRole = 'Manufacturer' }) => {
  const googleBtnRef = useRef(null);

  const handleGoogleCredentialResponse = async (response) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/google/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: response.credential,
          role: selectedRole,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Google sign-in failed');
      }

      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      const userRole = (data.user?.role || '').toLowerCase();
      let targetUrl = '/manufacturer/dashboard';
      if (userRole === 'buyer') {
        targetUrl = '/buyer/dashboard';
      } else if (userRole === 'administrator' || userRole === 'admin') {
        targetUrl = '/admin/dashboard';
      }

      window.location.replace(targetUrl);
    } catch (err) {
      console.error('Google sign-in error:', err);
      alert(err.message || 'Google sign-in failed. Please try again.');
    }
  };

  useEffect(() => {
    const initGoogleBtn = () => {
      if (window.google && window.google.accounts && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '654617074246-oncp1l526t1neu6ibr1jn6eljipcm7do.apps.googleusercontent.com',
          callback: handleGoogleCredentialResponse,
          auto_select: false,
        });

        // Render hidden button (we'll trigger it via our custom button)
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          type: 'standard',
          text: 'continue_with',
          shape: 'pill',
        });
      }
    };

    // Wait for GIS script to load
    if (window.google && window.google.accounts) {
      initGoogleBtn();
    } else {
      const interval = setInterval(() => {
        if (window.google && window.google.accounts) {
          clearInterval(interval);
          initGoogleBtn();
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [selectedRole]);

  return (
    <div className="space-y-3 w-full">
      <div className="relative flex items-center justify-center my-5">
        <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
        <span className="bg-white dark:bg-slate-900 px-3 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest absolute">
          OR
        </span>
      </div>

      <div className="w-full flex justify-center" ref={googleBtnRef}></div>
    </div>
  );
};

export default SocialLogin;
