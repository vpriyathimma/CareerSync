"use client";

import { useEffect, useSyncExternalStore } from "react";

const THEME_STORAGE_KEY = "theme";

function getThemeSnapshot() {
  if (typeof window === "undefined") {
    return "light" as const;
  }

  const stored = localStorage.getItem(THEME_STORAGE_KEY) as "light" | "dark" | null;
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  return stored || (prefersDark ? "dark" : "light");
}

function subscribeThemeChange(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("themechange", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("themechange", callback);
  };
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeThemeChange, getThemeSnapshot, () => "light");

  // Keep `data-theme` in sync whenever theme changes.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  function toggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <button
      aria-label="Toggle theme"
      onClick={toggle}
      className="rounded-full border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-2 text-sm font-medium leading-none text-[var(--fg)] transition hover:bg-white"
    >
      {theme === "dark" ? "Dark" : "Light"}
    </button>
  );
}
