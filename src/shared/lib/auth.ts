'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LocalProfile {
  id: string;
  name: string;
  createdAt: number;
}

interface AuthState {
  profile: LocalProfile | null;
  _hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;
  register: (name: string) => LocalProfile;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      profile: null,
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      register: (name) => {
        const p: LocalProfile = {
          id: typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `p_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          name: name.trim(),
          createdAt: Date.now(),
        };
        set({ profile: p });
        return p;
      },
      logout: () => set({ profile: null }),
    }),
    {
      name: 'reminderbot-auth',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
