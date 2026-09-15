import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-500" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0) {
    const userRole = user.role?.toLowerCase() || '';
    const hasAccess = allowedRoles.some((role) => role.toLowerCase() === userRole);

    if (!hasAccess) {
      if (userRole === 'buyer') return <Navigate to="/buyer/dashboard" replace />;
      if (userRole === 'administrator' || userRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
      return <Navigate to="/manufacturer/dashboard" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
