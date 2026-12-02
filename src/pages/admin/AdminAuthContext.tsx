import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminAuthApi, AdminUser, AuthStatusResponse } from '../../lib/adminApi';

interface AdminAuthContextValue {
  loading: boolean;
  backendReachable: boolean;
  initialized: boolean;
  authenticated: boolean;
  user: AdminUser | null;
  refreshStatus: () => Promise<AuthStatusResponse | null>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [backendReachable, setBackendReachable] = useState(true);
  const [initialized, setInitialized] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await adminAuthApi.getStatus();
      setBackendReachable(true);
      setInitialized(status.initialized);
      setAuthenticated(status.authenticated);
      setUser(status.user);
      return status;
    } catch {
      setBackendReachable(false);
      setAuthenticated(false);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const logout = useCallback(async () => {
    try {
      await adminAuthApi.logout();
    } finally {
      setAuthenticated(false);
      setUser(null);
    }
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        backendReachable,
        initialized,
        authenticated,
        user,
        refreshStatus,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth harus digunakan di dalam AdminAuthProvider');
  }
  return ctx;
};
