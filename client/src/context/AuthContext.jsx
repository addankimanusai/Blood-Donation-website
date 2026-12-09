import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ loading: true, user: null, donor: null });

  const refresh = async () => {
    try {
      const data = await api('/auth/me');
      setSession({ loading: false, ...data });
    } catch {
      setSession({ loading: false, user: null, donor: null });
    }
  };
  useEffect(() => { refresh(); }, []);

  const login = async (email, password) => { await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); await refresh(); };
  const register = async (email, password, confirmPassword) => { await api('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, confirmPassword }) }); await refresh(); };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setSession({ loading: false, user: null, donor: null }); };
  return <AuthContext.Provider value={{ ...session, refresh, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
