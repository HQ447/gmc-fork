'use client';
// Provider-neutral dependency injection: connect to the existing consent manager.
export function CookieSettingsButton({ onOpen }: { onOpen: () => void }) {
  return <button type="button" className="en-cookie-button" onClick={onOpen}>Cookie settings</button>;
}
