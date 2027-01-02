import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n';

const STORAGE_KEY = 'mycraft_auth_lang';
const AuthLangContext = createContext(null);

export function AuthLangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'kn' || saved === 'hi') return saved;
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <AuthLangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </AuthLangContext.Provider>
  );
}

export function useAuthLang() {
  return useContext(AuthLangContext);
}

export const useLang = useAuthLang;
