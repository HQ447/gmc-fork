// Server-side proxy for the vehicle-data (plate look-up) provider, so the API key never reaches the browser.
// The key lives in the VRM_API_KEY environment variable (Vercel project settings / .env.local).
import { isPlausibleUkVrm, normalizeVrm } from "@/lib/vrmLookup";
import { registrationVehicleImage } from "@/lib/imageMapping";

// Allow for the vehicle-data provider's variable response time on serverless hosts.
export const maxDuration = 35;

const API_URL = "https://api.checkcardetails.co.uk/vehicledata/vehicleregistration";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30; // look-ups per IP per window (per server instance: a brake, not a guarantee)
const hits = new Map<string, { start: number; n: number }>();

function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now - v.start > WINDOW_MS) hits.delete(k);
  }
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { start: now, n: 1 });
    return false;
  }
  entry.n += 1;
  return entry.n > MAX_PER_WINDOW;
}

// Only this site's own pages may call the route (blocks hot-linking from other sites and plain scripts).
function fromOwnSite(request: Request) {
  const host = request.headers.get("host") || "";
  if (/^localhost(:\d+)?$/.test(host)) return true;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin" || fetchSite === "same-site";
  try {
    return new URL(request.headers.get("referer") || "").host === host;
  } catch {
    return false;
  }
}

const json = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request: Request) {
  if (!fromOwnSite(request)) return json({ message: "Not allowed." }, 403);

  const key = process.env.VRM_API_KEY;
  if (!key) {
    console.error("vrm lookup: VRM_API_KEY is not set");
    return json({ message: "Registration look-up is not available right now." }, 503);
  }

  const vrm = normalizeVrm(new URL(request.url).searchParams.get("vrm") || "");
  if (!isPlausibleUkVrm(vrm)) return json({ message: "Please enter a valid UK registration number." }, 400);

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return json({ message: "Too many look-ups. Please try again in a few minutes." }, 429);

  const upstreamController = new AbortController();
  const timeoutId = setTimeout(() => upstreamController.abort(new DOMException("Lookup timed out", "TimeoutError")), 30000);
  const abortUpstream = () => upstreamController.abort(request.signal.reason);
  if (request.signal.aborted) abortUpstream();
  else request.signal.addEventListener("abort", abortUpstream, { once: true });

  try {
    const res = await fetch(`${API_URL}?apikey=${encodeURIComponent(key)}&vrm=${encodeURIComponent(vrm)}`, {
      cache: "no-store",
      signal: upstreamController.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const invalidRegistration = res.status === 400 || res.status === 404;
      const status = invalidRegistration ? 404 : res.status === 429 ? 503 : 502;
      const message = invalidRegistration
        ? "No vehicle found for this registration. Please check it and try again."
        : "The vehicle lookup service is temporarily unavailable. Please try again.";
      return json({ message }, status);
    }
    const make = data.make || "";
    const model = data.model || "";
    const yearOfManufacture = data.yearOfManufacture || "";
    const fuelType = data.fuelType || "";
    const colour = data.colour || data.color || "";
    const optional = (...keys: string[]) => {
      for (const field of keys) {
        const value = data[field];
        if (value != null && String(value).trim()) return String(value).trim();
      }
      return "";
    };

    // Return the vehicle facts used by the result card, omitting provider data that the UI does not need.
    return json({
      make,
      model,
      yearOfManufacture,
      engineCapacity: data.engineCapacity || "",
      fuelType,
      colour,
      engineDescription: optional("engineDescription", "engineSize"),
      engineCode: optional("engineCode", "engineCodeDescription"),
      bodyType: optional("bodyType", "vehicleType"),
      transmission: optional("transmission", "gearbox"),
      doors: optional("doors", "numberOfDoors"),
      seats: optional("seats", "seatingCapacity", "numberOfSeats"),
      registrationDate: optional("dateOfFirstRegistration", "monthOfFirstRegistration", "registrationDate"),
      co2Emissions: optional("co2Emissions", "co2"),
      euroStatus: optional("euroStatus", "euro"),
      motStatus: optional("motStatus") || optionalFrom(data.mot, "motStatus"),
      motExpiryDate: optional("motExpiryDate", "motExpiry", "motDueDate") || optionalFrom(data.mot, "motDueDate", "motExpiryDate"),
      taxStatus: optional("taxStatus") || optionalFrom(data.tax, "taxStatus"),
      taxDueDate: optional("taxDueDate") || optionalFrom(data.tax, "taxDueDate"),
      vehicleClass: optional("vehicleClass", "typeApproval"),
      wheelplan: optional("wheelplan", "wheelPlan"),
      // Return a real model photo that matches the provider's year/colour where
      // possible. This only searches cached filenames; it doesn't hash assets.
      vehicleImage: registrationVehicleImage(String(make), String(model), String(yearOfManufacture), String(fuelType), String(colour)) || "",
    });
  } catch (err) {
    const error = err as Error;
    console.error("vrm lookup failed:", error.message);
    const timedOut = error.name === "TimeoutError" || error.name === "AbortError";
    return json({ message: timedOut
      ? "The vehicle lookup took too long. Please try again."
      : "The vehicle lookup service is temporarily unavailable. Please try again." }, timedOut ? 504 : 502);
  } finally {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", abortUpstream);
  }
}

function optionalFrom(value: unknown, ...keys: string[]): string {
  if (!value || typeof value !== "object") return "";
  const fields = value as Record<string, unknown>;
  for (const key of keys) {
    const item = fields[key];
    if (item != null && String(item).trim()) return String(item).trim();
  }
  return "";
}
