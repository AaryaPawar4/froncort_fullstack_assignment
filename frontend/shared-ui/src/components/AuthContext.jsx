import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useApi } from '../hooks/useApi';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const api = useApi();
  const [user, setUser] = useState(null);
  const [activeOrg, setActiveOrg] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [orgRole, setOrgRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/api/session/me');
      setUser(data.user);
      setActiveOrg(data.activeOrg);
      setMemberships(data.memberships || []);
      setOrgRole(data.orgRole);
    } catch {
      setUser(null);
      setActiveOrg(null);
      setMemberships([]);
      setOrgRole(null);
    } finally {
      setIsLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const login = async (email, password) => {
    await api.post('/api/auth/login', { email, password });
    await fetchSession();
  };

  const logout = async () => {
    await api.post('/api/auth/logout');
    setUser(null);
    setActiveOrg(null);
    setMemberships([]);
    setOrgRole(null);
  };

  const logoutAll = async () => {
    await api.post('/api/auth/logout-all');
    setUser(null);
    setActiveOrg(null);
    setMemberships([]);
    setOrgRole(null);
  };

  const switchOrg = async (orgId) => {
    await api.post('/api/session/switch-org', { orgId });
    await fetchSession();
  };

  return (
    <AuthContext.Provider value={{
      user,
      activeOrg,
      memberships,
      orgRole,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      logoutAll,
      switchOrg,
      refreshAuth: fetchSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
