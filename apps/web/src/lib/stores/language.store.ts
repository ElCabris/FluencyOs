import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Language } from '@/types';

interface LanguageState {
  activeLanguage: Language | null;
  languages: Language[];
  setActiveLanguage: (language: Language | null) => void;
  setLanguages: (languages: Language[]) => void;
  addLanguage: (language: Language) => void;
  removeLanguage: (id: string) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      activeLanguage: null,
      languages: [],
      setActiveLanguage: (language) => set({ activeLanguage: language }),
      setLanguages: (languages) => {
        const active = languages.find((l) => l.isActive) ?? languages[0] ?? null;
        set({ languages, activeLanguage: active });
      },
      addLanguage: (language) =>
        set((state) => ({ languages: [...state.languages, language] })),
      removeLanguage: (id) =>
        set((state) => ({
          languages: state.languages.filter((l) => l.id !== id),
          activeLanguage:
            state.activeLanguage?.id === id
              ? state.languages.find((l) => l.id !== id) ?? null
              : state.activeLanguage,
        })),
    }),
    {
      name: 'fluencyos-language',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
    },
  ),
);
