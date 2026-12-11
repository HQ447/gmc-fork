"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "./Icon";
import UkFlag from "./UkFlag";
import { RegCheckMessage, useRegCheck } from "./quote/QuoteModal";
import type { BrandPageData } from "@/lib/brand";

type HeroData = BrandPageData["hero"] & { heading?: string };
type Card = HeroData["cards"][number] & { priceFrom?: string };

function EngineCard({ card, isCenter, onActivate }: { card: Card; isCenter: boolean; onActivate: () => void }) {
  return (
    <button type="button" onClick={onActivate} aria-label={`${card.code} engine`} className="group relative block w-full text-center outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]">
      <span className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500" style={{ opacity: isCenter ? 1 : 0.7, boxShadow: isCenter ? "0 0 34px -5px rgba(45,135,255,0.75), 0 22px 38px -16px rgba(0,0,0,0.85)" : "0 18px 32px -18px rgba(0,0,0,0.8)" }} />
      <span className="relative block min-h-[205px] overflow-hidden rounded-2xl border p-2.5 sm:min-h-[250px] sm:p-3 lg:min-h-[230px]" style={{ borderColor: isCenter ? "rgba(92,170,255,0.96)" : "rgba(92,154,235,0.58)", background: isCenter ? "linear-gradient(160deg, rgba(25,71,155,0.9) 0%, rgba(8,26,68,0.94) 55%, rgba(5,11,28,0.96) 100%)" : "linear-gradient(160deg, rgba(25,57,126,0.84) 0%, rgba(8,22,57,0.93) 58%, rgba(4,9,24,0.96) 100%)" }}>
        <span className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.16), transparent 34%), radial-gradient(90px 70px at 8% 0%, rgba(80,160,255,0.25), transparent 72%)" }} />
        <span className="relative block text-[18px] font-extrabold leading-none tracking-tight text-white sm:text-[28px] [text-shadow:0_2px_4px_rgba(0,0,0,0.55)]">{card.code}</span>
        <span className="relative mt-1 block truncate text-[10px] font-medium text-white/80 sm:text-[13px]">{card.name}</span>
        <span className="relative mt-2 flex h-[116px] items-center justify-center sm:mt-3 sm:h-[142px] lg:h-[124px]"><img src={card.image} alt="" draggable={false} className="h-full w-full scale-105 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.7)]" /></span>
        <span className="relative mt-2 block border-t border-white/20 pt-2 text-[10px] font-semibold text-white/90 sm:mt-3 sm:text-[12px]">{card.priceFrom ? <>From <strong className="text-[14px] text-white sm:text-[17px]">{card.priceFrom}</strong></> : "Request A Quote"}</span>
      </span>
    </button>
  );
}

function TrustStrip({ badges: _badges }: { badges: HeroData["trustBadges"] }) {
  const items = [
    { icon: "shield-check", title: "Verified UK Businesses", subtitle: "Companies House registration and address checked." },
    { icon: "cog", title: "Engine-Specific Matching", subtitle: "Your supplier confirms the exact engine specification." },
    { icon: "pin", title: "Local & Nationwide Suppliers", subtitle: "Nearby suppliers prioritised where suitable." },
    { icon: "wrench", title: "Choose Your Service", subtitle: "Supply only, supply and fit, or rebuild your engine." },
  ];
  return <div className="mt-8 border-t border-white/15 pt-5 lg:mt-2 lg:pt-6"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/15">{items.map((item) => <div key={item.title} className="flex items-start gap-3 lg:px-5 first:lg:pl-0"><Icon name={item.icon} className="mt-0.5 h-7 w-7 shrink-0 text-primary-400" /><div><p className="text-[13px] font-bold leading-tight text-white">{item.title}</p><p className="mt-1 text-[11px] leading-snug text-white/60">{item.subtitle}</p></div></div>)}</div></div>;
}

export default function BrandHero({ data, carImages = [] }: { data: HeroData; carImages?: string[] }) {
  const cards = (data.cards as Card[]).slice(0, 5);
  const total = cards.length;
  const rc = useRegCheck();
  const [center, setCenter] = useState(0);
  const [carIndex, setCarIndex] = useState(0);
  const [carDirection, setCarDirection] = useState<1 | -1>(1);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (total <= 1) return;
    const timer = window.setInterval(() => setCenter((value) => (value + 1) % total), 4500);
    return () => window.clearInterval(timer);
  }, [total]);

  const vehicles = [data.carImage, ...carImages.filter((image) => image && image !== data.carImage)].slice(0, 5);
  useEffect(() => {
    if (vehicles.length < 2) return;
    const timer = window.setInterval(() => {
      setCarDirection(1);
      setCarIndex((value) => (value + 1) % vehicles.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [vehicles.length]);

  function stepVehicle(direction: 1 | -1) {
    setCarDirection(direction);
    setCarIndex((value) => (value + direction + vehicles.length) % vehicles.length);
  }
  function selectVehicle(index: number) {
    setCarDirection(index >= carIndex ? 1 : -1);
    setCarIndex(index);
  }

  return (
    <section className="hero-bg relative overflow-hidden pb-5 text-white sm:pb-0">
      <div className="hero-dots pointer-events-none absolute inset-0 overflow-hidden" />
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 pb-2 pt-4 sm:px-6 lg:px-8 lg:pb-6 lg:pt-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] font-semibold text-white/55"><Link href="/" className="transition-colors hover:text-white">Home</Link><span aria-hidden>/</span><Link href="/brands" className="transition-colors hover:text-white">Brands</Link><span aria-hidden>/</span><span aria-current="page" className="text-white/85">{data.brand}</span></nav>
        <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:mt-6 lg:mt-8 lg:grid-cols-5 lg:gap-0">
          <div className="relative z-10 lg:col-span-2 lg:-translate-y-6">
            <h1 className="text-[clamp(18px,5vw,30px)] font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[46px]">
              <span className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-4">
                <img src={data.logo} alt="" draggable={false} className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] sm:h-11 sm:w-11 lg:h-[60px] lg:w-[60px]" />
                <span className="min-w-0">
                  <span className="lg:hidden">{data.heading || `${data.name} ${data.title}`}</span>
                  <span className="hidden lg:block">{data.name}</span>
                </span>
              </span>
              <span className="mt-1 hidden lg:block">{data.title}</span>
              <span className="mt-1 block text-[clamp(18px,5vw,30px)] leading-[1.08] text-primary-400 sm:mt-2 sm:text-[26px] lg:text-[30px]">{data.highlight}</span>
            </h1>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/75 sm:text-[14px]">{data.description}</p>
            <form id="reg-check" onSubmit={rc.onSubmit} className="mt-4 flex w-full max-w-[560px] items-stretch overflow-hidden rounded-xl border border-line bg-white p-1 shadow-[0_18px_40px_-18px_rgba(8,16,32,0.45)] dark:min-h-[46px] dark:rounded-[10px] dark:border-[3px] dark:border-black dark:bg-[#ffcc00] dark:p-0 dark:shadow-none sm:dark:min-h-[56px] lg:mt-5 lg:dark:min-h-[60px]">
              <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 dark:w-[54px] dark:flex-col dark:justify-center dark:gap-1 dark:self-stretch dark:rounded-none dark:border-0 dark:bg-[#0751a0] dark:px-1 sm:dark:w-[58px]">
                <UkFlag className="h-4 w-6 rounded-sm dark:h-[14px] dark:w-[22px] sm:dark:h-4 sm:dark:w-6" />
                <span className="text-[12px] font-bold text-ink-700 dark:text-[14px] dark:leading-none dark:text-[#ffcc00] sm:dark:text-[16px]">{data.regCheck.countryFlag === "GB" ? "UK" : data.regCheck.countryFlag}</span>
                <Icon name="chevron-down" className="h-3.5 w-3.5 text-ink-500 dark:hidden" />
              </span>
              <label htmlFor="brand-hero-reg" className="sr-only">Vehicle registration</label>
              <input
                id="brand-hero-reg"
                type="text"
                placeholder="REG HERE"
                value={rc.reg}
                onChange={rc.onChange}
                name="reg"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-2 text-center text-[18px] font-semibold tracking-wide text-ink-900 outline-none placeholder:text-center placeholder:text-ink-400 dark:bg-[#ffcc00] dark:px-3 dark:text-[19px] dark:font-extrabold dark:text-black dark:placeholder:text-black/55 sm:px-3 sm:text-[16px] lg:text-[24px] lg:placeholder:text-[24px] dark:lg:text-[24px] dark:lg:placeholder:text-[24px]"
              />
              <button type="submit" disabled={rc.loading} className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-primary-600 px-2.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-primary-500 disabled:cursor-wait disabled:opacity-70 dark:rounded-none dark:bg-[#0751a0] dark:px-2.5 dark:text-white dark:hover:bg-[#0b63c0] sm:px-5 sm:py-2.5 sm:text-[14px]">
                {rc.loading ? "Searching..." : "Find My Engine"}
              </button>
            </form>
            <RegCheckMessage error={rc.error} />
            <Link href="#shop-by-model" className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/70 transition-colors hover:text-white">{data.regCheck.helpText}<Icon name="chevron-right" className="h-3 w-3" /></Link>
            <div className="mt-3 flex flex-nowrap items-center gap-x-2 whitespace-nowrap text-[9px] text-white/75 sm:gap-x-3 sm:text-[11px]"><span>UK suppliers</span><span aria-hidden>•</span><span>Indicative prices</span><span aria-hidden>•</span><span>Supplier-confirmed specification</span></div>
          </div>

          <div className="relative min-w-0 lg:col-span-3 lg:-translate-x-10">
            <div className="relative z-20 mt-0 h-[218px] sm:mt-0 sm:h-[268px] lg:-translate-y-8 lg:h-[235px]"><div className="relative mx-auto h-full max-w-[900px]">
              <div className="absolute inset-0 flex items-center justify-center">{cards.map((card, cardIndex) => { const forwardOffset = (cardIndex - center + total) % total; const offset = forwardOffset > total / 2 ? forwardOffset - total : forwardOffset; const distance = Math.abs(offset); const isCenter = offset === 0; const isSide = distance === 1; const visible = narrow ? distance <= 1 : distance <= 2; const xOffset = narrow ? offset * 116 : distance === 0 ? 0 : Math.sign(offset) * (distance === 1 ? 165 : 305); const yOffset = isCenter ? -5 : distance === 1 ? 5 : 10; const scale = isCenter ? 0.96 : distance === 1 ? 0.82 : 0.74; const opacity = visible ? (isCenter ? 1 : distance === 1 ? 0.86 : 0.62) : 0; const rotate = isCenter ? 0 : distance === 1 ? offset * 2 : offset * 3; const floatVars = { "--dur": `${7 + (cardIndex % 3) * 0.7}s`, "--delay": `${-(cardIndex % 3) * 1.2}s`, "--amp": isCenter ? "5px" : "7px" } as CSSProperties; return <motion.div key={card.code} initial={false} animate={{ x: xOffset, y: yOffset, scale, opacity, rotate }} transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }} className="absolute w-[126px] sm:w-[184px] lg:w-[198px]" style={{ zIndex: isCenter ? 25 : isSide ? 15 : 10, pointerEvents: visible ? "auto" : "none" }}><div className="hero-float" style={floatVars}><EngineCard card={card} isCenter={isCenter} onActivate={() => isCenter ? window.location.assign(card.href) : setCenter(cardIndex)} /></div></motion.div>; })}</div>
            </div></div>
            <div className="brand-hero-plate lg:-mt-12"><svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-1/2 h-[96px] w-[96%] -translate-x-1/2 sm:h-[112px] sm:w-[92%] lg:h-[180px] lg:w-[96%]" fill="none" style={{ filter: "drop-shadow(0 0 5px rgba(72,150,255,0.95)) drop-shadow(0 0 16px rgba(37,99,235,0.72))", zIndex: 1 }}><ellipse cx="500" cy="270" rx="450" ry="54" stroke="#67b1ff" strokeWidth="2.5" opacity="0.9" /><ellipse cx="500" cy="270" rx="350" ry="38" stroke="#83c2ff" strokeWidth="1.5" opacity="0.62" /><ellipse cx="500" cy="270" rx="220" ry="22" stroke="#8ecbff" strokeWidth="1.5" opacity="0.42" /></svg>{vehicles.length > 1 && <><button type="button" onClick={() => stepVehicle(-1)} aria-label="Previous vehicle image" className="absolute left-[3%] top-[58%] z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-primary-300/70 bg-navy-900/70 text-primary-200 backdrop-blur transition hover:bg-primary-600 hover:text-white lg:left-[8%]"><Icon name="chevron-left" className="h-4 w-4" /></button><button type="button" onClick={() => stepVehicle(1)} aria-label="Next vehicle image" className="absolute right-[3%] top-[58%] z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-primary-300/70 bg-navy-900/70 text-primary-200 backdrop-blur transition hover:bg-primary-600 hover:text-white lg:right-[8%]"><Icon name="chevron-right" className="h-4 w-4" /></button></>}<AnimatePresence initial={false} mode="sync"><motion.div key={vehicles[carIndex] ?? data.carImage} initial={{ opacity: 0, x: carDirection > 0 ? 120 : -120, scale: 0.96, filter: "blur(7px)" }} animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, x: carDirection > 0 ? -120 : 120, scale: 0.98, filter: "blur(6px)" }} transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0" style={{ zIndex: 10 }}><img src={vehicles[carIndex] ?? data.carImage} alt={`${data.name} car`} draggable={false} className="vehicle-cutout brand-hero-car pointer-events-none select-none" /></motion.div></AnimatePresence></div>
            {vehicles.length > 1 && <div className="relative z-30 -mt-2 flex items-center justify-center gap-2"><span className="sr-only">Vehicle image controls</span>{vehicles.map((image, index) => <button key={image} type="button" onClick={() => selectVehicle(index)} aria-label={`Show vehicle image ${index + 1}`} aria-current={carIndex === index ? "true" : undefined} className={`h-2.5 w-2.5 rounded-full transition ${carIndex === index ? "bg-primary-500" : "bg-white/35 hover:bg-white/65"}`} />)}</div>}
            <p className="mt-2 text-center text-[10px] text-white/55">Indicative starting prices — supplier confirms final quote</p>
          </div>
        </div>
        <TrustStrip badges={data.trustBadges} />
      </div>
    </section>
  );
}
