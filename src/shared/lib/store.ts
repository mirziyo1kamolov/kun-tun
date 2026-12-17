'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'uz' | 'ru' | 'en';

interface AppState {
  language: Language;
  activeWorkspaceId: string | null;
  timeFormat: '12h' | '24h';
  weekStart: 0 | 1;
  setLanguage: (l: Language) => void;
  setActiveWorkspace: (id: string) => void;
  setTimeFormat: (f: '12h' | '24h') => void;
  setWeekStart: (w: 0 | 1) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'uz',
      activeWorkspaceId: null,
      timeFormat: '24h',
      weekStart: 1,
      setLanguage: (language) => set({ language }),
      setActiveWorkspace: (activeWorkspaceId) => set({ activeWorkspaceId }),
      setTimeFormat: (timeFormat) => set({ timeFormat }),
      setWeekStart: (weekStart) => set({ weekStart }),
    }),
    { name: 'reminderbot-prefs' }
  )
);
