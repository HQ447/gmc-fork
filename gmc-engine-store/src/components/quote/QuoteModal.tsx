"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "../Icon";
import QuoteForm from "./QuoteForm";
import type { QuoteOptions } from "./QuoteForm";
import EngineFamilyQuoteForm from "./EngineFamilyQuoteForm";
import { isPlausibleUkVrm, lookupVrm, normalizeVrm } from "@/lib/vrmLookup";

export type { QuoteOptions };

const QuoteModalContext = createContext<{ open: (opts?: QuoteOptions) => void }>({ open: () => {} });

// Any client component can call `useQuoteModal().open()` to show the shared quote popup.
export const useQuoteModal = () => useContext(QuoteModalContext);

/** Shared registration lookup for every page CTA. The popup opens only after
 * the server returns a vehicle for the entered registration. */
export function useRegCheck(extra: QuoteOptions = {}) {
  const { open } = useQuoteModal();
  const [reg, setReg] = useState("");
  const [postcode, setPostcode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sequence = useRef(0);
  const activeRequest = useRef<AbortController | null>(null);
  const loadingRef = useRef(false);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function submitRegistration() {
    if (loadingRef.current) return;
    const normalized = normalizeVrm(reg);
    if (!isPlausibleUkVrm(normalized)) {
      setError("Please enter a valid UK registration number.");
      return;
    }

    const requestId = ++sequence.current;
    const controller = new AbortController();
    activeRequest.current = controller;
    loadingRef.current = true;
    setLoading(true);
    setError("");
    try {
      const vehicle = await lookupVrm(normalized, controller.signal);
      if (requestId !== sequence.current) return;
      open({ ...extra, reg: vehicle.vrm, postcode: postcode.trim(), vehicle });
    } catch (caught) {
      if (requestId !== sequence.current || controller.signal.aborted) return;
      setError((caught as Error).message || "The vehicle lookup service is temporarily unavailable. Please try again.");
    } finally {
      if (requestId === sequence.current) {
        activeRequest.current = null;
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }

  return {
    reg,
    postcode,
    loading,
    error,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      activeRequest.current?.abort();
      activeRequest.current = null;
      sequence.current += 1;
      loadingRef.current = false;
      setLoading(false);
      setError("");
      setReg(e.target.value.toUpperCase());
    },
    onPostcodeChange: (e: React.ChangeEvent<HTMLInputElement>) => setPostcode(e.target.value.toUpperCase()),
    onSubmit: (e: React.FormEvent) => {
      e.preventDefault();
      void submitRegistration();
    },
  };
}

export function RegCheckMessage({ error, className = "" }: { error: string; className?: string }) {
  if (!error) return null;
  return <p role="alert" aria-live="polite" className={`mt-2 text-sm font-semibold text-red-600 dark:text-red-300 ${className}`}>{error}</p>;
}

function QuotePopup({ onClose, opts }: { onClose: () => void; opts: QuoteOptions }) {
  if (opts.engine) {
    return (
      <div className="relative max-h-[94dvh] overflow-y-auto rounded-[22px] border border-[#7f9bc2] bg-white shadow-2xl">
        <div className="relative bg-[#06172e] px-5 pb-3 pt-3 text-white sm:px-8 sm:pb-4 sm:pt-4">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-white hover:bg-white/10">
            <Icon name="close" className="h-7 w-7" />
          </button>
          <p className="pr-12 text-[24px] font-extrabold leading-none tracking-tight sm:text-[26px]">Engined<span className="text-primary-500">.</span></p>
          <h2 className="mt-2 pr-10 text-[20px] font-extrabold leading-tight tracking-tight sm:text-[24px]">Get Quotes For Your {opts.engine.brand} {opts.engine.code} Engine</h2>
          <p className="mt-1 pr-8 text-[12px] leading-4 text-white/85 sm:text-[13px]">Tell us what you need. We’ll connect you with suitable UK engine suppliers.</p>
        </div>
        <EngineFamilyQuoteForm opts={opts as QuoteOptions & { engine: NonNullable<QuoteOptions["engine"]> }} onClose={onClose} />
      </div>
    );
  }

  return (
    <div className="relative max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white text-ink-900 shadow-2xl dark:border-white/15 dark:bg-[#0b1226] dark:text-white sm:max-h-[94dvh]">
      <div className="relative bg-[#06172e] px-5 pb-4 pt-5 text-white sm:px-8 sm:pb-5 sm:pt-6">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white sm:right-5 sm:top-5">
          <Icon name="close" className="h-6 w-6" />
        </button>
        <h2 className="pr-10 text-[22px] font-extrabold leading-tight tracking-tight sm:text-[26px]">
          {opts.heading || (opts.reg ? "Get My Vehicle Information" : "Get Your Free Engine Quote")}
        </h2>
        <p className="mt-2 max-w-3xl pr-6 text-[13px] leading-relaxed text-white/80 sm:text-[14px]">
          Review the available vehicle details, then share your request with suitable UK engine suppliers.
        </p>
      </div>
      <div className="p-4 sm:p-6">
        <QuoteForm opts={opts} source="quote-popup" idPrefix="popup" />
      </div>
    </div>
  );
}

export default function QuoteModalProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{ opts: QuoteOptions; id: number } | null>(null);
  const sessionId = useRef(0);
  const previousOpts = useRef<QuoteOptions | null>(null);
  // open() may also be handed straight to onClick, so only a plain options object counts
  const open = useCallback((o?: QuoteOptions) => {
    const plain = o && typeof o === "object" && !("nativeEvent" in o) ? o : {};
    setSession({ opts: { ...plain }, id: ++sessionId.current });
  }, []);
  const close = useCallback(() => setSession(null), []);
  const value = useMemo(() => ({ open }), [open]);

  useEffect(() => {
    if (!session && previousOpts.current?.returnFocusId) {
      const target = previousOpts.current.returnFocusId;
      window.setTimeout(() => document.getElementById(target)?.focus(), 0);
    }
    previousOpts.current = session?.opts ?? null;
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [session, close]);

  return (
    <QuoteModalContext.Provider value={value}>
      {children}
      {session && typeof document !== "undefined" && createPortal((
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Get your free engine quote"
          className="fixed inset-0 z-[9999] flex h-dvh items-start justify-center overflow-y-auto bg-black/60 p-2 pt-3 backdrop-blur-md sm:items-center sm:p-5"
          onClick={close}
        >
          <div className={`relative w-full ${session.opts.engine ? "max-w-4xl" : "max-w-3xl"}`} onClick={(e) => e.stopPropagation()}>
            <QuotePopup key={session.id} onClose={close} opts={session.opts} />
          </div>
        </div>
      ), document.body)}
    </QuoteModalContext.Provider>
  );
}
