import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api('/auth/me').then((data) => { if (mounted) setUser(data.user); })
      .catch(() => { if (mounted) setUser(null); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(credentials) { const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }); setUser(data.user); return data.user; },
    async register(details) { const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(details) }); setUser(data.user); return data.user; },
    async logout() { try { await api('/auth/logout', { method: 'POST' }); } finally { setUser(null); } },
    async refreshUser() { const data = await api('/auth/me'); setUser(data.user); return data.user; },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
