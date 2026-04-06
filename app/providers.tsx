'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { IUser } from '@/types';

// ─── Auth Context ─────────────────────────────────────────────────────────────
interface AuthContextType {
  user: IUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  logout: async () => {},
  refreshUser: async () => {},
});

// ─── Theme Context ────────────────────────────────────────────────────────────
interface ThemeContextType {
  isDark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggle: () => {},
});

// ─── Providers ────────────────────────────────────────────────────────────────
export function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);

  // Load theme preference
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = saved === 'dark' || (!saved && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggle: toggleTheme }}>
      <AuthContext.Provider value={{ user, loading: authLoading, logout, refreshUser: fetchUser }}>
        {children}
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export const useTheme = () => useContext(ThemeContext);
