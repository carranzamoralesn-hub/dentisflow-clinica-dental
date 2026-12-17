import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppLanguage,
  LANGUAGE_LOCALE,
  TRANSLATIONS,
  TranslationDictionary,
} from './translations';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: TranslationDictionary;
}

const STORAGE_KEY = 'dentisflow_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'es',
  setLang: () => {},
  t: TRANSLATIONS.es,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh' || saved === 'es') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'es';
  });

  useEffect(() => {
    document.documentElement.lang = LANGUAGE_LOCALE[lang];
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
