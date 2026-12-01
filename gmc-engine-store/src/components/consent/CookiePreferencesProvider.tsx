"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CookieSettingsButton } from "@/components/navigation/CookieSettingsButton";

type CookiePreferences = { necessary: true; analytics: boolean; updatedAt: string };
type CookiePreferencesContextValue = {
  preferences: CookiePreferences;
  openPreferences: () => void;
};

const COOKIE_NAME = "engined_cookie_preferences";
const defaultPreferences: CookiePreferences = {
  necessary: true,
  analytics: false,
  updatedAt: "",
};
const CookiePreferencesContext = createContext<CookiePreferencesContextValue | null>(null);

function readPreferences(): CookiePreferences {
  try {
    const entry = document.cookie.split("; ").find((value) => value.startsWith(`${COOKIE_NAME}=`));
    if (!entry) return defaultPreferences;
    const parsed = JSON.parse(decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)));
    return {
      necessary: true,
      analytics: parsed.analytics === true,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return defaultPreferences;
  }
}

export function CookiePreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [isOpen, setIsOpen] = useState(false);
  const [analyticsChoice, setAnalyticsChoice] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setPreferences(readPreferences());
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const openPreferences = useCallback(() => {
    setAnalyticsChoice(preferences.analytics);
    setIsOpen(true);
  }, [preferences.analytics]);

  const savePreferences = useCallback((analytics: boolean) => {
    const next: CookiePreferences = {
      necessary: true,
      analytics,
      updatedAt: new Date().toISOString(),
    };
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(next))}; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
    setPreferences(next);
    window.dispatchEvent(new CustomEvent("engined:cookie-preferences-change", { detail: next }));
    setIsOpen(false);
  }, []);

  const contextValue = useMemo(() => ({ preferences, openPreferences }), [preferences, openPreferences]);

  return (
    <CookiePreferencesContext.Provider value={contextValue}>
      {children}
      <dialog
        ref={dialogRef}
        className="en-cookie-dialog"
        aria-labelledby="en-cookie-dialog-title"
        onCancel={() => setIsOpen(false)}
        onClose={() => setIsOpen(false)}
      >
        <div className="en-cookie-dialog-inner">
          <p className="en-cookie-eyebrow">ENGINED privacy choices</p>
          <h2 id="en-cookie-dialog-title">Cookie settings</h2>
          <p>Choose whether optional analytics may be used. Necessary storage stays active so the site can remember essential settings.</p>
          <div className="en-cookie-choice">
            <div>
              <strong>Necessary</strong>
              <p>Required for core site functions and always on.</p>
            </div>
            <span className="en-cookie-status">Always on</span>
          </div>
          <label className="en-cookie-choice" htmlFor="en-analytics-choice">
            <span>
              <strong>Optional analytics</strong>
              <span className="en-cookie-description">Allow optional analytics where configured on this site.</span>
            </span>
            <input
              id="en-analytics-choice"
              type="checkbox"
              checked={analyticsChoice}
              onChange={(event) => setAnalyticsChoice(event.target.checked)}
            />
          </label>
          <div className="en-cookie-actions">
            <button type="button" className="en-cookie-secondary" onClick={() => savePreferences(false)}>Reject optional</button>
            <button type="button" className="en-cookie-secondary" onClick={() => savePreferences(analyticsChoice)}>Save choices</button>
            <button type="button" className="en-cookie-primary" onClick={() => savePreferences(true)}>Accept optional</button>
          </div>
          <button type="button" className="en-cookie-close" onClick={() => setIsOpen(false)}>Close</button>
        </div>
      </dialog>
    </CookiePreferencesContext.Provider>
  );
}

export function CookieSettingsTrigger() {
  const context = useContext(CookiePreferencesContext);
  if (!context) throw new Error("CookieSettingsTrigger must be used inside CookiePreferencesProvider");
  return <CookieSettingsButton onOpen={context.openPreferences} />;
}

export function useCookiePreferences() {
  const context = useContext(CookiePreferencesContext);
  if (!context) throw new Error("useCookiePreferences must be used inside CookiePreferencesProvider");
  return context.preferences;
}
