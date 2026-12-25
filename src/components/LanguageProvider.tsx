import { useEffect, useState, type ReactNode } from "react";
import { LanguageContext } from "../hooks/useLanguage";
import { MESSAGES, isLanguage, matchLanguage, type Language } from "../lib/messages";
import { readPreference, writePreference } from "../lib/preferences";

const STORAGE_KEY = "language";

function initialLanguage(): Language {
  const saved = readPreference(STORAGE_KEY);
  return isLanguage(saved) ? saved : matchLanguage(navigator.languages);
}

/** Gives the app its language: the one the user chose or, until then, the browser's. */
export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const t = MESSAGES[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.pageTitle;
  }, [language, t]);

  const chooseLanguage = (next: Language) => {
    writePreference(STORAGE_KEY, next);
    setLanguage(next);
  };

  return (
    <LanguageContext value={{ language, setLanguage: chooseLanguage, t }}>
      {children}
    </LanguageContext>
  );
}
