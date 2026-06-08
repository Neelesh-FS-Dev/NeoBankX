'use client';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AdminUser } from './types';

interface AuthState {
  token: string | null;
  user: AdminUser | null;
  setAuth: (token: string, user: AdminUser) => void;
  logout: () => void;
}

const safeStorage = {
  getItem: (n: string) => (typeof window !== 'undefined' ? window.localStorage.getItem(n) : null),
  setItem: (n: string, v: string) => {
    if (typeof window !== 'undefined') window.localStorage.setItem(n, v);
  },
  removeItem: (n: string) => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(n);
  },
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'neobankx-admin', storage: createJSONStorage(() => safeStorage) },
  ),
);
