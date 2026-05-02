import { createContext, useContext, useMemo, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('afro_user') || 'null'));
  const [admin, setAdmin] = useState(() => JSON.parse(localStorage.getItem('afro_admin') || 'null'));

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('afro_token', data.data.token);
    localStorage.setItem('afro_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('afro_token', data.data.token);
    localStorage.setItem('afro_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  };

  const adminLogin = async (email, password) => {
    const { data } = await api.post('/admin/login', { email, password });
    localStorage.setItem('afro_admin_token', data.data.token);
    localStorage.setItem('afro_admin', JSON.stringify(data.data.admin));
    setAdmin(data.data.admin);
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    localStorage.setItem('afro_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    localStorage.setItem('afro_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    ['afro_token', 'afro_user', 'afro_admin_token', 'afro_admin'].forEach((key) => localStorage.removeItem(key));
    setUser(null);
    setAdmin(null);
  };

  const value = useMemo(
    () => ({ user, admin, login, register, adminLogin, refreshUser, updateProfile, logout }),
    [user, admin],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
