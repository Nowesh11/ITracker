'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/lib/api';
import type { UserProfile } from '@/types';

interface AuthCtx {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, string>) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const { user: u } = await api.auth.me();
      setUser(u);
    } catch { setUser(null); }
  };

  useEffect(() => {
    const token = localStorage.getItem('it_token');
    if (!token) { setLoading(false); return; }
    api.auth.me()
      .then(({ user: u }) => setUser(u))
      .catch(() => localStorage.removeItem('it_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const { token, user: u } = await api.auth.login(email, password);
    localStorage.setItem('it_token', token);
    setUser(u);
  };

  const register = async (data: Record<string, string>) => {
    const { token, user: u } = await api.auth.register(data);
    localStorage.setItem('it_token', token);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('it_token');
    setUser(null);
    window.location.href = '/auth';
  };

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
