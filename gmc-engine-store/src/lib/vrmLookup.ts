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

export async function lookupVrm(rawReg: string): Promise<VehicleDetails> {
  const vrm = (rawReg || "").replace(/\s+/g, "").toUpperCase();
  if (!vrm) throw new Error("Please enter a vehicle registration number.");

  const url = `/api/vrm?vrm=${encodeURIComponent(vrm)}`;
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Please enter a valid UK registration number.");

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
    throw new Error(data.message || "Vehicle information is unavailable for this registration.");
  }
  return vehicle;
}
