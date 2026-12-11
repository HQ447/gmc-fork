"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Icon from "../Icon";
import QuoteForm from "./QuoteForm";
import type { QuoteOptions } from "./QuoteForm";
import EngineFamilyQuoteForm from "./EngineFamilyQuoteForm";

export type { QuoteOptions };

const QuoteModalContext = createContext<{ open: (opts?: QuoteOptions) => void }>({ open: () => {} });

// Any client component can call `useQuoteModal().open()` to show the shared quote popup.
export const useQuoteModal = () => useContext(QuoteModalContext);

/** Registration box that opens the quote popup (with the lookup already running) on submit. */
export function useRegCheck(extra: QuoteOptions = {}) {
  const { open } = useQuoteModal();
  const [reg, setReg] = useState("");
  const [postcode, setPostcode] = useState("");
  return {
    reg,
    postcode,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setReg(e.target.value.toUpperCase()),
    onPostcodeChange: (e: React.ChangeEvent<HTMLInputElement>) => setPostcode(e.target.value.toUpperCase()),
    onSubmit: (e: React.FormEvent) => {
      e.preventDefault();
      open({ ...extra, reg: reg.trim(), postcode: postcode.trim() });
    },
  };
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
  const [opts, setOpts] = useState<QuoteOptions | null>(null);
  const previousOpts = useRef<QuoteOptions | null>(null);
  // open() may also be handed straight to onClick, so only a plain options object counts
  const open = useCallback((o?: QuoteOptions) => {
    const plain = o && typeof o === "object" && !("nativeEvent" in o) ? o : {};
    setOpts({ ...plain });
  }, []);
  const close = useCallback(() => setOpts(null), []);
  const value = useMemo(() => ({ open }), [open]);

  useEffect(() => {
    if (!opts && previousOpts.current?.returnFocusId) {
      const target = previousOpts.current.returnFocusId;
      window.setTimeout(() => document.getElementById(target)?.focus(), 0);
    }
    previousOpts.current = opts;
  }, [opts]);

  useEffect(() => {
    if (!opts) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [opts, close]);

  return (
    <QuoteModalContext.Provider value={value}>
      {children}
      {opts && typeof document !== "undefined" && createPortal((
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Get your free engine quote"
          className="fixed inset-0 z-[9999] flex h-dvh items-start justify-center overflow-y-auto bg-black/60 p-2 pt-3 backdrop-blur-md sm:items-center sm:p-5"
          onClick={close}
        >
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <QuotePopup onClose={close} opts={opts} />
          </div>
        </div>
      ), document.body)}
    </QuoteModalContext.Provider>
  );
}
