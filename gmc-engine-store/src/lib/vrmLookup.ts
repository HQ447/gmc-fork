// Plate look-up goes through our own /api/vrm route: the provider key stays on the server (VRM_API_KEY).

export type VehicleDetails = {
  vrm: string;
  make: string;
  model: string;
  year: string;
  engineCapacity: string;
  fuelType: string;
  colour: string;
  engineDescription?: string;
  engineCode?: string;
  bodyType?: string;
  transmission?: string;
  doors?: string;
  seats?: string;
  registrationDate?: string;
  co2Emissions?: string;
  euroStatus?: string;
  motStatus?: string;
  motExpiryDate?: string;
  taxStatus?: string;
  taxDueDate?: string;
  vehicleClass?: string;
  wheelplan?: string;
  vehicleImage?: string;
};

function textValue(value: unknown): string {
  return value == null ? "" : String(value).trim();
}

export function normalizeVrm(rawReg: string): string {
  return (rawReg || "").replace(/\s+/g, "").toUpperCase();
}

export function isPlausibleUkVrm(vrm: string): boolean {
  return /^[A-Z0-9]{2,8}$/.test(vrm);
}

export async function lookupVrm(rawReg: string, signal?: AbortSignal): Promise<VehicleDetails> {
  const vrm = normalizeVrm(rawReg);
  if (!isPlausibleUkVrm(vrm)) throw new Error("Please enter a valid UK registration number.");

  const url = `/api/vrm?vrm=${encodeURIComponent(vrm)}`;
  let res: Response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new DOMException("Lookup timed out", "TimeoutError")), 32000);
  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) abortFromCaller();
  else signal?.addEventListener("abort", abortFromCaller, { once: true });
  try {
    res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    const reason = error as Error;
    if (signal?.aborted) throw new Error("Registration lookup cancelled.");
    if (reason.name === "TimeoutError" || reason.name === "AbortError") {
      throw new Error("The vehicle lookup took too long. Please try again.");
    }
    throw new Error("The vehicle lookup service is temporarily unavailable. Please try again.");
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortFromCaller);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = String(data.message || "");
    if (res.status === 400 || res.status === 404 || /valid UK registration|no vehicle found|vehicle information is unavailable/i.test(message)) {
      throw new Error("Please enter a valid UK registration number.");
    }
    throw new Error(message || "The vehicle lookup service is temporarily unavailable. Please try again.");
  }

  const vehicle: VehicleDetails = {
    vrm,
    make: textValue(data.make),
    model: textValue(data.model),
    year: textValue(data.yearOfManufacture),
    engineCapacity: textValue(data.engineCapacity),
    fuelType: textValue(data.fuelType),
    colour: textValue(data.colour || data.color),
    engineDescription: textValue(data.engineDescription || data.engineSize),
    engineCode: textValue(data.engineCode || data.engineCodeDescription),
    bodyType: textValue(data.bodyType || data.vehicleType),
    transmission: textValue(data.transmission || data.gearbox),
    doors: textValue(data.doors || data.numberOfDoors),
    seats: textValue(data.seats || data.seatingCapacity || data.numberOfSeats),
    registrationDate: textValue(data.dateOfFirstRegistration || data.monthOfFirstRegistration),
    co2Emissions: textValue(data.co2Emissions || data.co2),
    euroStatus: textValue(data.euroStatus || data.euro),
    motStatus: textValue(data.motStatus),
    motExpiryDate: textValue(data.motExpiryDate || data.motExpiry),
    taxStatus: textValue(data.taxStatus),
    taxDueDate: textValue(data.taxDueDate),
    vehicleClass: textValue(data.vehicleClass || data.typeApproval),
    wheelplan: textValue(data.wheelplan || data.wheelPlan),
    vehicleImage: textValue(data.vehicleImage),
  };
  if (!vehicle.make && !vehicle.model && !vehicle.year && !vehicle.engineCapacity) {
    throw new Error("Please enter a valid UK registration number.");
  }
  return vehicle;
}
