import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, saveSession, clearSession } from '../services/api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cv_user')); } catch { return null; }
  });
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('cv_token')));

  useEffect(() => {
    if (!localStorage.getItem('cv_token')) { setAuthLoading(false); return; }
    api.get('/auth/me')
      .then(({ data }) => { const current = data.data.user; setUser(current); localStorage.setItem('cv_user', JSON.stringify(current)); })
      .catch(() => { clearSession(); setUser(null); })
      .finally(() => setAuthLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data.data); setUser(data.data.user); return data.data.user;
  };
  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.data); setUser(data.data.user); return data.data.user;
  };
  const refreshUser = async () => {
    const { data } = await api.get('/users/profile');
    setUser(data.data.user); localStorage.setItem('cv_user', JSON.stringify(data.data.user));
    return data.data.user;
  };
  const updateUser = (nextUser) => { setUser(nextUser); localStorage.setItem('cv_user', JSON.stringify(nextUser)); };
  const logout = () => { clearSession(); setUser(null); };
  const value = useMemo(() => ({ user, authLoading, login, register, logout, refreshUser, updateUser }), [user, authLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
