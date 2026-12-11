import Link from "next/link";
import Icon from "../Icon";
import UkFlag from "../UkFlag";
import type { ModelPageData } from "@/lib/model";
import { resolveHref } from "@/lib/links";
import { brandSlugFor } from "@/lib/slugs";
import { hubSlugs } from "@/lib/hub";
import ModelHeroCarousel from "./ModelHeroCarousel";
import AccentHeading from "@/components/hero/AccentHeading";
import HeroBulletList from "@/components/hero/HeroBulletList";
import { engineHubHref } from "@/lib/engineRoutes";

type Data = ModelPageData["hero"] & { heading?: string; bullets?: string[] };

const engineHubByCode = new Map(hubSlugs.map((slug) => [slug.replace(/[^a-z0-9]/gi, "").toLowerCase(), slug]));

function getEngineBulletLinks(bullets?: string[]): Record<string, string> {
  const links: Record<string, string> = {};
  for (const bullet of bullets ?? []) {
    const label = bullet.match(/^\s*(?:[-*+]\s*)?\*\*(.+?):\*\*/)?.[1];
    if (!label) continue;
    const slug = engineHubByCode.get(label.replace(/[^a-z0-9]/gi, "").toLowerCase());
    if (slug) links[label] = engineHubHref(slug);
  }
  return links;
}

export default function ModelHero({ data, trustBadges }: { data: Data; trustBadges: Data["trustBadges"] }) {
  const engineBulletLinks = getEngineBulletLinks(data.bullets);
  return (
    <section className="model-hero hero-bg relative overflow-hidden pb-5 text-white sm:pb-0">
      <div className="hero-dots pointer-events-none absolute inset-0 overflow-hidden" />
      <div className="relative z-10 mx-auto w-full max-w-content px-4 pb-2 pt-4 sm:px-6 lg:px-8 lg:pb-6 lg:pt-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-white/55">
          <Link href="/" className="transition-colors hover:text-white">Home</Link>
          <Icon name="chevron-right" className="h-3 w-3 opacity-60" />
          <Link href={resolveHref("/brands")} className="transition-colors hover:text-white">Brands</Link>
          <Icon name="chevron-right" className="h-3 w-3 opacity-60" />
          <Link href={resolveHref(`/${brandSlugFor(data.brand)}`)} className="transition-colors hover:text-white">{data.brand}</Link>
          <Icon name="chevron-right" className="h-3 w-3 opacity-60" />
          <span aria-current="page" className="text-white/85">{data.model} Engines</span>
        </nav>

        <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:mt-6 lg:mt-8 lg:grid-cols-5 lg:gap-0">
          <div className="relative z-10 lg:col-span-2 lg:-translate-y-6">
            <div className="flex items-center gap-3 lg:gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={data.logo} alt="" draggable={false} className="h-11 w-11 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] lg:h-[60px] lg:w-[60px]" />
              <span className="text-[15px] font-semibold text-white/75">{data.brand}</span>
            </div>
            <h1 className="mt-1 text-[30px] font-extrabold leading-[1.16] tracking-tight text-white sm:text-4xl lg:text-[46px]">
              {data.heading ? (
                <span className="block"><AccentHeading text={data.heading} accentClassName="text-primary-400" /></span>
              ) : (
                <>
                  <span className="block">{data.model}</span>
                  <span className="mt-1 block text-[22px] sm:text-3xl lg:text-[30px]">{data.titleSuffix}</span>
                  <span className="mt-1 block text-[26px] text-primary-400 sm:text-4xl lg:text-[46px]">{data.highlight}</span>
                </>
              )}
            </h1>
            <svg aria-hidden="true" viewBox="0 0 160 18" className="model-hero-title-accent" fill="none">
              <defs>
                <linearGradient id="model-title-accent-gradient" x1="3" y1="14" x2="158" y2="4" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8ec5ff" />
                  <stop offset="0.48" stopColor="#3b82f6" />
                  <stop offset="0.86" stopColor="#2563eb" />
                  <stop offset="1" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M3 14C47 7 100 2 157 5" stroke="url(#model-title-accent-gradient)" strokeLinecap="round" strokeWidth="4.5" />
            </svg>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/75 sm:text-[14px]">{data.description}</p>
            <HeroBulletList items={data.bullets} label="Engine family guide prices" className="model-hero-bullets mt-2 max-w-[560px]" textClassName="text-[13px] leading-relaxed text-white/85 sm:text-[14px]" expandParentheticals labelLinks={engineBulletLinks} labelLinkClassName="text-primary-400 hover:text-primary-300" />
            {data.longDescription && <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-white/55">{data.longDescription}</p>}

            <form id="reg-check" className="mt-4 flex max-w-[560px] items-stretch overflow-hidden rounded-xl border border-line bg-white p-1 shadow-[0_18px_40px_-18px_rgba(8,16,32,0.45)] dark:min-h-[52px] dark:rounded-[10px] dark:border-[3px] dark:border-black dark:bg-[#ffcc00] dark:p-0 dark:shadow-none sm:dark:min-h-[60px] lg:mt-5 lg:dark:min-h-[64px]">
              <span className="flex shrink-0 items-center gap-1 rounded-lg border border-line px-2 dark:w-[48px] dark:flex-col dark:justify-center dark:gap-1 dark:self-stretch dark:rounded-none dark:border-0 dark:bg-[#0751a0] dark:px-0.5 sm:gap-1.5 sm:px-2.5 sm:dark:w-[58px] sm:dark:px-1">
                <UkFlag className="h-4 w-6 rounded-sm dark:h-[14px] dark:w-[22px] sm:dark:h-4 sm:dark:w-6 lg:dark:h-[18px] lg:dark:w-[26px]" />
                <span className="text-[12px] font-bold text-ink-700 dark:text-[14px] dark:leading-none dark:text-[#ffcc00] sm:dark:text-[16px] lg:dark:text-[15px]">{data.regCheck.countryFlag === "GB" ? "UK" : data.regCheck.countryFlag}</span>
                <Icon name="chevron-down" className="h-3.5 w-3.5 text-ink-500 dark:hidden" />
              </span>
              <label htmlFor="model-hero-reg" className="sr-only">Vehicle registration</label>
              <input
                id="model-hero-reg"
                type="text"
                placeholder="REG HERE"
                name="reg"
                autoComplete="off"
                aria-label="Vehicle registration"
                className="min-w-0 flex-1 bg-transparent px-3 text-center text-base font-semibold tracking-wide text-ink-900 outline-none placeholder:text-center placeholder:text-ink-400 dark:bg-[#ffcc00] dark:px-4 dark:text-[17px] dark:font-extrabold dark:text-black dark:placeholder:text-black/55 sm:text-[14px] lg:text-[22px] lg:placeholder:text-[22px] dark:lg:text-[22px] dark:lg:placeholder:text-[22px]"
              />
              <button type="submit" className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-primary-600 px-2.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-primary-500 dark:rounded-none dark:bg-[#0751a0] dark:px-2.5 dark:text-white dark:hover:bg-[#0b63c0] sm:px-5 sm:py-2.5 sm:text-[14px]">
                Find My Engine
              </button>
            </form>
          </div>

          <div className="relative min-w-0 lg:col-span-3">
            <div className="relative z-20 mt-0 hidden h-[218px] sm:h-[268px] lg:block lg:h-[235px]">
              <div className="relative mx-auto h-full max-w-[900px]">
                <ModelHeroCarousel cards={data.cards} desktop />
              </div>
            </div>
            <div className="relative z-20 sm:mt-8 lg:hidden">
              <ModelHeroCarousel cards={data.cards} />
            </div>

            <div className="model-hero-plate lg:-mt-12">
              <svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-1/2 h-[96px] w-full -translate-x-1/2 sm:h-[112px] sm:w-[96%] lg:h-[180px] lg:w-full" fill="none" style={{ filter: "drop-shadow(0 0 5px rgba(72,150,255,0.95)) drop-shadow(0 0 16px rgba(37,99,235,0.72))", zIndex: 1 }}>
                <ellipse cx="500" cy="270" rx="450" ry="54" stroke="#67b1ff" strokeWidth="2.5" opacity="0.9" />
                <ellipse cx="500" cy="270" rx="350" ry="38" stroke="#83c2ff" strokeWidth="1.5" opacity="0.62" />
                <ellipse cx="500" cy="270" rx="220" ry="22" stroke="#8ecbff" strokeWidth="1.5" opacity="0.42" />
              </svg>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={data.carImage} alt={data.model} draggable={false} className="vehicle-cutout model-hero-car pointer-events-none select-none" />
            </div>
          </div>
        </div>

        <div className="relative z-0 mt-3 sm:mt-10 lg:mt-6">
          <div className="grid grid-cols-4 gap-1 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
            {trustBadges.map((badge) => {
              const mobileTitle = badge.title === "UK Nationwide Delivery" ? "UK Delivery" : badge.title;
              return (
                <div key={badge.title} className="model-hero-badge flex min-h-[34px] min-w-0 flex-row items-center justify-center gap-1.5 px-1 py-0.5 text-left max-[359px]:gap-0.5 max-[359px]:px-0.5 sm:min-h-[54px] sm:justify-start sm:gap-3 sm:px-4 sm:py-2">
                  <Icon name={badge.icon} className="h-3 w-3 shrink-0 text-primary-300 max-[359px]:h-2.5 max-[359px]:w-2.5 sm:h-6 sm:w-6" />
                  <div className="min-w-0 max-w-[44px] max-[359px]:max-w-[52px] sm:max-w-none">
                    <p className="text-[9px] font-bold leading-[1.05] text-white max-[359px]:text-[8px] sm:text-[13px] sm:leading-tight">
                      <span className="sm:hidden">{mobileTitle}</span>
                      <span className="hidden sm:inline">{badge.title}</span>
                    </p>
                    <p className="sr-only mt-0.5 break-words text-[8px] leading-[1.1] text-white/60 sm:not-sr-only sm:mt-1 sm:text-[11px] sm:leading-snug">{badge.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
