'use client';
import { useEffect, useRef, type ReactNode } from 'react';

// Native details keeps all catalogue links in server-rendered HTML and works without JS.
export function Disclosure({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOthers = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      if (target !== id && ref.current) ref.current.open = false;
    };
    const outside = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) ref.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && ref.current?.open) {
        const hadFocus = ref.current.contains(document.activeElement);
        ref.current.open = false;
        if (hadFocus) ref.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('engined-menu-open', closeOthers);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('engined-menu-open', closeOthers);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [id]);
  return <details ref={ref} className="en-disclosure" onToggle={(event) => {
    if (event.currentTarget.open) document.dispatchEvent(new CustomEvent('engined-menu-open', { detail: id }));
  }} onClick={(event) => {
    if ((event.target as Element).closest('a') && ref.current) ref.current.open = false;
  }}>
    <summary aria-controls={id}>{label}<svg className="en-chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg></summary>
    <div id={id} className="en-mega">{children}</div>
  </details>;
}
