"use client";

import {
  createContext,
  useContext,
  useCallback,
  type ReactNode,
} from "react";
import {
  getTranslation,
  type LanguageCode,
  type TranslationKey,
} from "./translations";
import { useSettingsStore } from "@/store/useSettingsStore";

interface I18nContextValue {
  lang: LanguageCode;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  t: (key) => key,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const language = useSettingsStore((s) => s.language);

  const t = useCallback(
    (key: TranslationKey) => getTranslation(language, key),
    [language]
  );

  return (
    <I18nContext.Provider value={{ lang: language, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
