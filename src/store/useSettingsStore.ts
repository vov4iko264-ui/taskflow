"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "@/lib/i18n/translations";

export type ThemeMode = "light" | "dark";

interface SettingsState {
  theme: ThemeMode;
  language: LanguageCode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (language: LanguageCode) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      language: "en",
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" }),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "taskflow-settings",
    }
  )
);
