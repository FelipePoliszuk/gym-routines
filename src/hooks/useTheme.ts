import { useEffect, useState } from "react";
import { readPreference, writePreference } from "../lib/preferences";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark";

// The script in index.html already chose the theme before the first paint.
const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/** The color theme: the one the user chose or, until then, the system's. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      if (!isTheme(readPreference(STORAGE_KEY))) setTheme(system.matches ? "dark" : "light");
    };
    // The system may have changed while this script was loading.
    followSystem();
    system.addEventListener("change", followSystem);
    return () => system.removeEventListener("change", followSystem);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    writePreference(STORAGE_KEY, next);
    setTheme(next);
  };

  return { theme, toggleTheme };
}
