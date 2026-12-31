import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'km' | 'en'
export type Theme = 'light' | 'dark'
type Settings = { lang: Lang; theme: Theme; setLang: (l: Lang) => void; toggleTheme: () => void }

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      lang: 'km',
      theme: 'light',
      setLang: (lang) => set({ lang }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'cma-settings' },
  ),
)
