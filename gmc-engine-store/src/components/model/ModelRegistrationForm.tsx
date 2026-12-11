"use client";

import Icon from "../Icon";
import UkFlag from "../UkFlag";
import { RegCheckMessage, useRegCheck } from "@/components/quote/QuoteModal";

export default function ModelRegistrationForm({ countryFlag }: { countryFlag: string }) {
  const rc = useRegCheck();

  return (
    <>
      <form id="reg-check" onSubmit={rc.onSubmit} className="mt-4 flex max-w-[560px] items-stretch overflow-hidden rounded-xl border border-line bg-white p-1 shadow-[0_18px_40px_-18px_rgba(8,16,32,0.45)] dark:min-h-[52px] dark:rounded-[10px] dark:border-[3px] dark:border-black dark:bg-[#ffcc00] dark:p-0 dark:shadow-none sm:dark:min-h-[60px] lg:mt-5 lg:dark:min-h-[64px]">
        <span className="flex shrink-0 items-center gap-1 rounded-lg border border-line px-2 dark:w-[48px] dark:flex-col dark:justify-center dark:gap-1 dark:self-stretch dark:rounded-none dark:border-0 dark:bg-[#0751a0] dark:px-0.5 sm:gap-1.5 sm:px-2.5 sm:dark:w-[58px] sm:dark:px-1">
          <UkFlag className="h-4 w-6 rounded-sm dark:h-[14px] dark:w-[22px] sm:dark:h-4 sm:dark:w-6 lg:dark:h-[18px] lg:dark:w-[26px]" />
          <span className="text-[12px] font-bold text-ink-700 dark:text-[14px] dark:leading-none dark:text-[#ffcc00] sm:dark:text-[16px] lg:dark:text-[15px]">{countryFlag === "GB" ? "UK" : countryFlag}</span>
          <Icon name="chevron-down" className="h-3.5 w-3.5 text-ink-500 dark:hidden" />
        </span>
        <label htmlFor="model-hero-reg" className="sr-only">Vehicle registration</label>
        <input
          id="model-hero-reg"
          type="text"
          placeholder="REG HERE"
          value={rc.reg}
          onChange={rc.onChange}
          name="reg"
          autoComplete="off"
          aria-label="Vehicle registration"
          className="min-w-0 flex-1 bg-transparent px-3 text-center text-base font-semibold tracking-wide text-ink-900 outline-none placeholder:text-center placeholder:text-ink-400 dark:bg-[#ffcc00] dark:px-4 dark:text-[17px] dark:font-extrabold dark:text-black dark:placeholder:text-black/55 sm:text-[14px] lg:text-[22px] lg:placeholder:text-[22px] dark:lg:text-[22px] dark:lg:placeholder:text-[22px]"
        />
        <button type="submit" disabled={rc.loading} className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-primary-600 px-2.5 py-1.5 text-[12px] font-bold text-white transition-colors hover:bg-primary-500 disabled:cursor-wait disabled:opacity-70 dark:rounded-none dark:bg-[#0751a0] dark:px-2.5 dark:text-white dark:hover:bg-[#0b63c0] sm:px-5 sm:py-2.5 sm:text-[14px]">
          {rc.loading ? "Searching..." : "Find My Engine"}
        </button>
      </form>
      <RegCheckMessage error={rc.error} />
    </>
  );
}
