import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type AppLanguage = 'ja' | 'en';

const LANG_STORAGE_KEY = 'molsim_lang_v1';

let currentLanguageSingleton: AppLanguage = 'ja';

function detectInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'ja';
  try {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('lang') || '').toLowerCase();
    if (q === 'en' || q === 'ja') {
      return q;
    }
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ja') {
      return saved;
    }
    const navLang = (navigator.language || '').toLowerCase();
    return navLang.startsWith('ja') ? 'ja' : 'en';
  } catch {
    return 'ja';
  }
}

export function getCurrentLanguage(): AppLanguage {
  return currentLanguageSingleton;
}

export interface LanguageContextValue {
  lang: AppLanguage;
  isEn: boolean;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
  t: (ja: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ja',
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (ja) => ja,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    const initial = detectInitialLanguage();
    currentLanguageSingleton = initial;
    return initial;
  });

  useEffect(() => {
    currentLanguageSingleton = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.title =
        lang === 'en'
          ? 'MolSim Academy — Multiscale Simulation Learning Lab'
          : 'MolSim Academy — マルチスケールシミュレーション学習ラボ';
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
  };

  const toggleLang = () => {
    setLangState((prev) => (prev === 'ja' ? 'en' : 'ja'));
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang,
      toggleLang,
      t: (ja: string, en: string) => (lang === 'en' ? en : ja),
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
