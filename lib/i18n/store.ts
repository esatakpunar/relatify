import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale, Dictionary } from './index';
import { getDictionary, getNestedTranslation } from './index';

interface I18nStore {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

export const useI18n = create<I18nStore>()(
  persist(
    (set, get) => ({
      locale: 'en',
      dictionary: getDictionary('en'),
      setLocale: (locale: Locale) => {
        const dictionary = getDictionary(locale);
        set({ locale, dictionary });
      },
      t: (key: string) => {
        const { dictionary } = get();
        return getNestedTranslation(dictionary, key);
      },
    }),
    {
      name: 'dealogify-locale',
      skipHydration: true,
      partialize: (state) => ({ locale: state.locale }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Update dictionary after rehydration
          state.dictionary = getDictionary(state.locale);
        }
      },
    }
  )
);
