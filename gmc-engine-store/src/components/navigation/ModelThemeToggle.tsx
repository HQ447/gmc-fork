"use client";

import { useEffect, useState } from "react";

export function ModelThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const applyTheme = (dark: boolean) => {
      setIsDark(dark);
      document.documentElement.classList.toggle("dark", dark);
    };
    applyTheme(window.localStorage.getItem("gmc-model-theme") === "dark");
    const onThemeChange = (event: Event) => {
      const dark = (event as CustomEvent<boolean>).detail === true;
      window.localStorage.setItem("gmc-model-theme", dark ? "dark" : "light");
      applyTheme(dark);
    };
    window.addEventListener("engined:model-theme-change", onThemeChange);
    return () => window.removeEventListener("engined:model-theme-change", onThemeChange);
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    window.localStorage.setItem("gmc-model-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    setIsDark(next);
    window.dispatchEvent(new CustomEvent("engined:model-theme-change", { detail: next }));
  };

  return (
    <button
      type="button"
      className="en-theme-toggle"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      {isDark ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.7 8.7 0 1 0 20.2 15.3Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      )}
    </button>
  );
}
