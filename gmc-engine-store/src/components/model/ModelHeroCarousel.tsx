"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Icon from "../Icon";
import type { ModelPageData } from "@/lib/model";

type Card = ModelPageData["hero"]["cards"][number];

/** Adapter that gives model cards the same glass face as brand hero cards. */
export function EngineCard({
  card,
  isCenter = true,
  onActivate,
}: {
  card: Card;
  isCenter?: boolean;
  onActivate?: () => void;
}) {
  return (
    <button type="button" onClick={onActivate} aria-label={`${card.code} engine${isCenter ? ", Popular Engine" : ""}`} className="group relative block w-full text-center outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]">
      <span className={`model-engine-card-glow pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ${isCenter ? "model-engine-card-glow-active" : ""}`} />
      {isCenter && (
        <span className="model-engine-popular model-engine-popular-position model-engine-popular-active pointer-events-none absolute left-[66%] z-20 hidden whitespace-nowrap sm:block lg:left-[112%]" aria-hidden="true">
          <span className="block -rotate-[9deg]">Popular Engines</span>
          <svg aria-hidden="true" viewBox="0 0 64 42" className="model-engine-popular-arrow model-engine-popular-arrow-wide hidden sm:block" fill="none">
            <path d="M59 5C42 5 28 12 24 27c-1 3-1 6 0 9m0 0-6-6m6 6 7-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          </svg>
        </span>
      )}
      <span className={`model-engine-card-face relative block min-h-[205px] overflow-hidden rounded-2xl border p-2.5 sm:min-h-[250px] sm:p-3 lg:min-h-[230px] ${isCenter ? "model-engine-card-face-active" : ""}`} style={{ borderColor: isCenter ? "rgba(126,190,255,0.82)" : "rgba(142,184,231,0.36)", background: isCenter ? "linear-gradient(148deg, rgba(26,73,139,0.62) 0%, rgba(8,25,53,0.76) 54%, rgba(4,10,22,0.84) 100%)" : "linear-gradient(148deg, rgba(20,49,91,0.48) 0%, rgba(7,19,40,0.66) 56%, rgba(3,8,18,0.78) 100%)", backdropFilter: "saturate(135%) blur(16px)", WebkitBackdropFilter: "saturate(135%) blur(16px)" }}>
        <span className="model-engine-card-highlight pointer-events-none absolute inset-0 rounded-2xl" />
        <span className="relative block text-[12px] font-extrabold leading-none tracking-tight text-white sm:text-[18px] lg:text-[22px] [text-shadow:0_2px_4px_rgba(0,0,0,0.55)]">{card.code}</span>
        <span className="relative mt-1 block truncate text-[10px] font-medium text-white/80 sm:text-[13px]">{card.spec}</span>
        <span className="relative mt-2 flex h-[108px] items-center justify-center sm:mt-3 sm:h-[132px] lg:h-[112px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.image} alt="" draggable={false} className="h-full w-full scale-105 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.7)]" />
        </span>
        <span className="relative mt-2 block border-t border-white/20 pt-2 text-[10px] font-semibold text-white/90 sm:mt-3 sm:text-[12px]">{card.priceFrom ? <>From <strong className="text-[14px] text-white sm:text-[17px]">{card.priceFrom}</strong></> : "Request A Quote"}</span>
      </span>
    </button>
  );
}

/**
 * The model hero uses the same three-card, auto-advancing rail as the brand
 * hero. Every card stays mounted so the next engine travels in from the side
 * instead of replacing the front card in place.
 */
export default function ModelHeroCarousel({ cards, desktop = false }: { cards: Card[]; desktop?: boolean }) {
  const total = cards.length;
  const featuredIndex = Math.max(0, cards.findIndex((c) => "featured" in c && c.featured));
  const [center, setCenter] = useState(featuredIndex);
  const [railWidth, setRailWidth] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const dragX = useRef(0);
  const moved = useRef(0);
  const animLock = useRef(0);

  useEffect(() => {
    if (total <= 1) return;
    const id = window.setInterval(() => {
      setCenter((current) => (current + 1) % total);
    }, 4500);
    return () => window.clearInterval(id);
  }, [total]);

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const updateWidth = () => setRailWidth(rail.clientWidth);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [desktop]);

  const go = (dir: number) => {
    const now = Date.now();
    if (now - animLock.current < 500 || total <= 1) return;
    animLock.current = now;
    setCenter((current) => (current + dir + total) % total);
  };

  const onDown = (e: React.PointerEvent) => {
    dragX.current = e.clientX;
    moved.current = 0;
  };

  const onMove = (e: React.PointerEvent) => {
    if (dragX.current) moved.current = e.clientX - dragX.current;
  };

  const onUp = () => {
    if (moved.current < -50) go(1);
    else if (moved.current > 50) go(-1);
    dragX.current = 0;
    setTimeout(() => (moved.current = 0), 0);
  };

  const cardWidth = desktop ? 198 : viewportWidth >= 640 ? 184 : railWidth > 0 && railWidth < 360 ? 112 : 126;
  const desiredOffset = desktop ? 165 : 104;
  const availableOffset = railWidth > 0
    ? Math.max(0, (railWidth - cardWidth * 0.78) / 2 - 48)
    : desktop ? 165 : 84;
  const sideCardOffset = Math.min(desiredOffset, availableOffset);
  const navigationInset = railWidth > 0
    ? Math.max(6, railWidth / 2 - sideCardOffset - (cardWidth * 0.78) / 2 - 14 - 36)
    : 6;

  return (
    <div className={desktop ? "absolute inset-x-0 top-0 z-[60]" : "relative lg:hidden"}>
      <div
        ref={railRef}
        className={`relative mx-auto w-full ${desktop ? "h-[220px] max-w-[900px] overflow-visible" : "h-[264px] overflow-hidden sm:h-[288px] sm:overflow-visible"} select-none`}
        style={{ touchAction: "pan-y" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
      >
        {!desktop && total > 0 && (
          <span className="model-engine-popular model-engine-popular-active model-engine-popular-phone pointer-events-none absolute z-[75] whitespace-nowrap sm:hidden" aria-hidden="true">
            <span className="block -rotate-[9deg]">Popular Engines</span>
            <svg aria-hidden="true" viewBox="0 0 120 44" className="model-engine-popular-phone-arrow" fill="none">
              <path d="M115 5C83 0 43 7 12 37M12 37L16 27M12 37L22 34" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
            </svg>
          </span>
        )}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous engine"
              className="model-engine-carousel-arrow absolute top-1/2 z-[80] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border text-primary-200 transition-all hover:text-white"
              style={{ left: `${navigationInset}px` }}
            >
              <Icon name="chevron-left" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next engine"
              className="model-engine-carousel-arrow absolute top-1/2 z-[80] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border text-primary-200 transition-all hover:text-white"
              style={{ right: `${navigationInset}px` }}
            >
              <Icon name="chevron-right" className="h-4 w-4" />
            </button>
          </>
        )}

        {cards.map((card, cardIdx) => {
          const forwardOffset = (cardIdx - center + total) % total;
          const offset = total === 2 && cardIdx !== center
            ? (center === 0 ? 1 : -1)
            : forwardOffset > total / 2 ? forwardOffset - total : forwardOffset;
          const distance = Math.abs(offset);
          const isCenter = offset === 0;
          const isSide = distance === 1;
          const xOffset = offset * sideCardOffset;
          const yOffset = isCenter ? 0 : isSide ? 8 : 18;
          const scale = isCenter ? 1 : isSide ? 0.78 : 0.56;
          const opacity = isCenter ? 1 : isSide ? 0.72 : 0;
          const rotate = isCenter ? 0 : offset * 4;
          const floatVars = {
            ["--dur" as string]: `${7 + (cardIdx % 3) * 0.7}s`,
            ["--delay" as string]: `${-(cardIdx % 3) * 1.2}s`,
            ["--amp" as string]: isCenter ? "7px" : "9px",
          } as React.CSSProperties;

          return (
            <div
              key={card.code}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                zIndex: isCenter ? 70 : isSide ? 65 : 1,
                pointerEvents: isCenter || isSide ? "auto" : "none",
              }}
            >
              <motion.div
                initial={false}
                animate={{ x: xOffset, y: yOffset, scale, opacity, rotate }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className={`w-[126px] sm:w-[184px] lg:w-[198px] ${railWidth > 0 && !desktop && railWidth < 360 ? "max-[420px]:w-[112px]" : ""}`}
              >
                <div className="hero-float" style={floatVars}>
                  <EngineCard
                    card={card}
                    isCenter={isCenter}
                    onActivate={() => {
                      if (isCenter) {
                        window.location.assign(card.href);
                        return;
                      }
                      go(offset > 0 ? 1 : -1);
                    }}
                  />
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {!desktop && (
        <div className="-mt-4 flex items-center justify-center gap-2 sm:mt-1.5">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i > center ? 1 : i < center ? -1 : 0)}
              aria-label={`Go to engine ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${center === i ? "w-5 bg-primary-500" : "w-2 bg-ink-400/40 dark:bg-white/25"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
