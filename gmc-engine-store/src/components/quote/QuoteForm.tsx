"use client";

import { useEffect, useRef, useState } from "react";
import UkFlag from "../UkFlag";
import Icon from "../Icon";
import useLeadForm, { LeadStatus } from "./useLeadForm";
import { isPlausibleUkVrm, lookupVrm, normalizeVrm } from "@/lib/vrmLookup";
import type { VehicleDetails } from "@/lib/vrmLookup";

export type QuoteEngineDetails = {
  brand: string;
  code: string;
  displacement?: string;
  fuel?: string;
  image?: string;
  href?: string;
};

/** What opens the quote form: an optional heading, vehicle lookup, selected engine and enquiry note. */
export type QuoteOptions = {
  heading?: string;
  brand?: string;
  reg?: string;
  postcode?: string;
  engineCode?: string;
  part?: string;
  note?: string;
  engine?: QuoteEngineDetails;
  requestService?: boolean;
  service?: "Replacement engine" | "Supply-only engine" | "Supply and fit" | "Engine rebuild";
  returnFocusId?: string;
  vehicle?: VehicleDetails;
  lookupError?: string;
};

const FIELD =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/25 dark:border-white/15 dark:bg-[#101b2c] dark:text-white dark:placeholder:text-white/45 sm:text-sm";

function RegistrationPlate({ value }: { value: string }) {
  const registration = value.replace(/\s+/g, "").toUpperCase();
  if (!registration) return null;
  return (
    <div aria-label={`Vehicle registration ${registration}`} className="inline-flex max-w-full items-stretch overflow-hidden rounded-md border-[3px] border-black bg-[#ffcc00] shadow-sm">
      <span className="flex w-9 shrink-0 flex-col items-center justify-center gap-0.5 bg-[#0751a0] px-1 py-1 text-center text-[10px] font-extrabold leading-tight text-white"><UkFlag className="h-3.5 w-5 rounded-sm" /><span>GB</span></span>
      <span className="min-w-0 flex-1 px-3 py-1 text-center text-[19px] font-extrabold uppercase tracking-[0.08em] text-black sm:text-[22px]">{registration}</span>
    </div>
  );
}

/**
 * The lead form: registration lookup, then contact details. Used by the site-wide quote popup and the
 * contact page, so both send the same payload to /api/send-lead. `idPrefix` keeps field ids unique when
 * the popup is open on top of a page that already has a form.
 */
export default function QuoteForm({ opts = {}, source = "quote-popup", idPrefix = "quote" }: { opts?: QuoteOptions; source?: string; idPrefix?: string }) {
  const lead = useLeadForm(source);
  const [reg, setReg] = useState(opts.reg || "");
  const [engineCode, setEngineCode] = useState(opts.engineCode || "");
  const [service, setService] = useState(opts.service || "");
  const [vehicle, setVehicle] = useState<VehicleDetails | null>(opts.vehicle || null);
  const [looking, setLooking] = useState(false);
  const [lookupError, setLookupError] = useState(opts.lookupError || "");
  const lastLookupRef = useRef("");
  const lookupSequenceRef = useRef(0);

  async function lookup(plate: string) {
    const normalized = normalizeVrm(plate);
    if (!normalized) {
      setLookupError("Please enter a vehicle registration number.");
      return;
    }
    if (!isPlausibleUkVrm(normalized)) {
      setLookupError("Please enter a valid UK registration number.");
      return;
    }
    if (lastLookupRef.current === normalized) return;
    lastLookupRef.current = normalized;
    const sequence = ++lookupSequenceRef.current;
    setLooking(true);
    setLookupError("");
    try {
      const v = await lookupVrm(normalized);
      if (sequence !== lookupSequenceRef.current) return;
      setVehicle(v);
      setReg(v.vrm);
    } catch (err) {
      if (sequence !== lookupSequenceRef.current) return;
      setVehicle(null);
      setLookupError((err as Error).message || "Please enter a valid UK registration number.");
    } finally {
      if (sequence === lookupSequenceRef.current) setLooking(false);
      if (lastLookupRef.current === normalized) lastLookupRef.current = "";
    }
  }

  // Registration CTAs open the popup first and look up the passed plate here.
  useEffect(() => {
    if (opts.reg && !opts.vehicle && !opts.lookupError) void lookup(opts.reg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // custom fields clear their own state when the form resets (after a successful send)
  function onReset() {
    setReg(opts.reg || "");
    setEngineCode("");
    setService("");
    setVehicle(opts.vehicle || null);
    setLookupError("");
    lastLookupRef.current = "";
    lookupSequenceRef.current += 1;
  }

  const id = (n: string) => `${idPrefix}-${n}`;

  return (
    <form onSubmit={lead.handleSubmit} onReset={onReset} aria-busy={looking} className="space-y-3">
      {opts.engineCode ? (
        <div className="rounded-lg border border-primary-200 bg-[#f4f7fc] px-3 py-2.5">
          <label htmlFor={id("engine-code")} className="mb-1 block text-sm font-bold text-ink-900">Engine code</label>
          <input
            id={id("engine-code")}
            type="text"
            value={engineCode}
            onChange={(event) => setEngineCode(event.target.value.toUpperCase())}
            autoComplete="off"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base font-semibold tracking-wide text-ink-900 outline-none placeholder:text-ink-400 sm:text-sm"
          />
          <p className="mt-1 text-[12px] text-ink-600">Engine code carried over from your supplier search.</p>
        </div>
      ) : !vehicle ? (
        <div>
          <label htmlFor={id("reg")} className="mb-1 block text-sm font-bold text-ink-900">Vehicle registration</label>
          <div className="flex min-h-[48px] min-w-0 items-stretch overflow-hidden rounded-lg border border-line bg-white dark:border-white/15 dark:bg-[#101b2c]">
            <span className="flex shrink-0 items-center gap-1.5 border-r border-line bg-[#eef1f6] px-2.5 dark:border-white/10 dark:bg-white/5">
              <UkFlag className="h-4 w-6 rounded-sm" />
              <span className="text-[11px] font-bold text-ink-700 dark:text-white/75">UK</span>
            </span>
            <input
              id={id("reg")}
              type="text"
              value={reg}
              onChange={(e) => {
                lookupSequenceRef.current += 1;
                lastLookupRef.current = "";
                setLooking(false);
                setReg(e.target.value.toUpperCase());
                setVehicle(null);
                setLookupError("");
              }}
              onBlur={() => { if (reg.trim()) void lookup(reg); }}
              onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void lookup(reg); } }}
              autoComplete="off"
              placeholder="ENTER REGISTRATION"
              aria-describedby={id("reg-help")}
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-center text-[17px] font-extrabold uppercase tracking-wide text-ink-900 outline-none placeholder:text-ink-400 dark:text-white dark:placeholder:text-white/45 sm:text-[18px]"
            />
            <button
              type="button"
              onClick={() => void lookup(reg)}
              disabled={looking || !reg.trim()}
              className="shrink-0 border-l border-line px-3 text-[12px] font-bold text-primary-700 disabled:opacity-50 dark:border-white/10 dark:text-primary-300"
            >
              {looking ? "Checking…" : "Check"}
            </button>
          </div>
          <p id={id("reg-help")} className="mt-1 text-[11px] text-ink-500 dark:text-white/55">Vehicle details are checked when you leave this field, press Enter or choose Check.</p>
        </div>
      ) : null}

      {looking && !vehicle && (
        <div role="status" aria-live="polite" className="flex flex-wrap items-center gap-3 rounded-xl border border-primary-200 bg-[#f4f7fc] p-3 dark:border-primary-400/25 dark:bg-[#101b2c]">
          <RegistrationPlate value={reg} />
          <p className="text-sm font-semibold text-ink-700 dark:text-white/80">Checking vehicle details…</p>
        </div>
      )}
      {lookupError && !vehicle && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-400/25 dark:bg-red-950/25">
          <RegistrationPlate value={reg} />
          <p className="min-w-0 flex-1 text-[12.5px] font-semibold text-red-700 dark:text-red-300">{lookupError}</p>
        </div>
      )}

      {vehicle && (
        <div className={`grid gap-4 rounded-xl border border-primary-200 bg-[#f4f7fc] p-3 text-[13px] text-ink-800 dark:border-primary-400/25 dark:bg-[#101b2c] sm:p-4 ${vehicle.vehicleImage ? "sm:grid-cols-[minmax(150px,.8fr)_minmax(0,1.2fr)]" : ""}`}>
          {vehicle.vehicleImage && <figure className="flex min-w-0 items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={vehicle.vehicleImage}
              alt={`${[vehicle.make, vehicle.model, vehicle.year].filter(Boolean).join(" ")} vehicle`}
              onError={(event) => { event.currentTarget.style.display = "none"; }}
              className="h-[150px] w-full rounded-lg object-contain sm:h-[170px]"
            />
          </figure>}
          <div className="min-w-0">
            <div className="flex justify-center sm:justify-start">
              <RegistrationPlate value={vehicle.vrm || reg} />
            </div>
            <h3 className="mt-2 border-b border-line pb-2 text-center text-[16px] font-extrabold uppercase leading-tight text-ink-900 dark:border-white/10 dark:text-white sm:text-left sm:text-[18px]">
              {[vehicle.make, vehicle.model].filter(Boolean).join(" ") || "Vehicle details"}
            </h3>
            <dl className="mt-2 flex flex-col">
              {([
                ["Year", vehicle.year, "calendar"],
                ["Fuel type", vehicle.fuelType, "fuel"],
                ["Capacity", vehicle.engineCapacity ? `${vehicle.engineCapacity} cc` : "", "gauge"],
              ] as Array<[string, string | undefined, string]>).filter(([, value]) => Boolean(value)).map(([label, value, icon]) => (
                <div key={label} className="flex min-w-0 items-center gap-3 border-b border-line/70 py-2 last:border-b-0 dark:border-white/10">
                  <Icon name={icon} className="h-5 w-5 shrink-0 text-[#bd8b4d]" />
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-500 dark:text-white/55">{label}</dt>
                    <dd className="break-words text-[13px] font-semibold leading-snug text-ink-900 dark:text-white sm:text-sm">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {/* vehicle details travel with the lead */}
      <input type="hidden" name="vehicle_vrm" value={vehicle?.vrm || reg.replace(/\s+/g, "")} />
      <input type="hidden" name="vehicle_brand" value={vehicle?.make || ""} />
      <input type="hidden" name="vehicle_series" value={vehicle?.model || ""} />
      <input type="hidden" name="year" value={vehicle?.year || ""} />
      <input type="hidden" name="engine_capacity" value={vehicle?.engineCapacity || ""} />
      <input type="hidden" name="fuel_type" value={vehicle?.fuelType || ""} />
      <input type="hidden" name="vehicle_part" value={opts.part || "Engine"} />
      {(opts.engine || engineCode || opts.brand) && (
        <>
          <input type="hidden" name="engine_brand" value={opts.engine?.brand || opts.brand || ""} />
          <input type="hidden" name="engine_code" value={opts.engine?.code || engineCode} />
          <input type="hidden" name="engine_displacement" value={opts.engine?.displacement || ""} />
          <input type="hidden" name="engine_fuel" value={opts.engine?.fuel || ""} />
        </>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={id("name")} className="mb-1 block text-sm font-bold text-ink-900">Name</label>
          <input id={id("name")} name="name" required autoComplete="name" placeholder="Your name" className={FIELD} />
        </div>
        <div>
          <label htmlFor={id("number")} className="mb-1 block text-sm font-bold text-ink-900">Phone</label>
          <input id={id("number")} name="number" type="tel" required autoComplete="tel" placeholder="Your phone number" className={FIELD} />
        </div>
        <div>
          <label htmlFor={id("email")} className="mb-1 block text-sm font-bold text-ink-900">Email</label>
          <input id={id("email")} name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={FIELD} />
        </div>
        <div>
          <label htmlFor={id("postcode")} className="mb-1 block text-sm font-bold text-ink-900">Postcode</label>
          <input id={id("postcode")} name="postcode" defaultValue={opts.postcode || ""} autoComplete="postal-code" placeholder="Delivery postcode" className={FIELD} />
        </div>
      </div>

      {(opts.engine || opts.requestService) && (
        <div>
          <label htmlFor={id("service")} className="mb-1 block text-sm font-bold text-ink-900">What Do You Need?</label>
          <select
            id={id("service")}
            name="service"
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={FIELD}
          >
            <option value="">Select An Option</option>
            <option value="Replacement engine">Replacement Engine</option>
            <option value="Supply-only engine">Supply-Only Engine</option>
            <option value="Supply and fit">Supply And Fit</option>
            <option value="Engine rebuild">Engine Rebuild</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor={id("description")} className="mb-1 block text-sm font-bold text-ink-900">Enquiry <span className="font-normal text-ink-500">(optional)</span></label>
        <textarea id={id("description")} name="description" rows={3} defaultValue={opts.note || ""} placeholder="Tell us the engine or vehicle you need, or anything we should know." className={FIELD} />
      </div>

      <button
        type="submit"
        disabled={lead.status === "loading" || looking}
        className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-primary-600 text-[15px] font-bold text-white transition-colors hover:bg-primary-500 disabled:opacity-60"
      >
        {lead.status === "loading" ? "Sending..." : "Get My Free Quote"}
        <Icon name="arrow-right" className="h-5 w-5" />
      </button>
      <p className="text-[12px] leading-5 text-ink-600">We use your enquiry details to match your request and share them with a small number of suitable suppliers who may contact you. Read our <a href="/privacy" className="font-semibold text-primary-700 underline underline-offset-2">Privacy Policy</a>.</p>
      <LeadStatus lead={lead} />
    </form>
  );
}
