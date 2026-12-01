"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EngineSearch } from "./EngineSearch";

export function ResponsiveNavigation({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`en-responsive-menu${open ? " is-open" : ""}`}>
      <button
        ref={toggleRef}
        type="button"
        className="en-mobile-menu-toggle"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="en-mobile-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        )}
      </button>
      <div id="en-mobile-navigation" className="en-mobile-panel">
        <div className="en-mobile-search"><EngineSearch /></div>
        <div onClick={(event) => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}>
          {children}
        </div>
      </div>
    </div>
  );
}
