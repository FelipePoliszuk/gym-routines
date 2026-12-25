import { createContext, useContext } from "react";
import { MESSAGES, type Language, type Messages } from "../lib/messages";

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** The interface texts in the current language. */
  t: Messages;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: MESSAGES.en,
});

export const useLanguage = () => useContext(LanguageContext);
