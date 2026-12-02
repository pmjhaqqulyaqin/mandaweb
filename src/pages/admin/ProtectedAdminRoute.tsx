import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';

export const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loading, backendReachable, initialized, authenticated } = useAdminAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="w-10 h-10 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!backendReachable) {
    return <Navigate to="/login" replace />;
  }
  if (!initialized) {
    return <Navigate to="/setup-admin" replace />;
  }
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
