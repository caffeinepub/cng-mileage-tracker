export type FuelType = "cng" | "petrol" | "diesel" | "ev";

export type Vehicle = {
  id: string;
  name: string;
  fuelType: FuelType;
  nickname?: string;
};

export type FillUp = {
  id: string;
  cost: number; // Cost of fuel filled (₹)
  rate: number; // Rate (₹/unit) — 0 for EV
  quantity: number; // auto = cost / rate for liquid fuels, or kWh directly for EV
  fuelType?: FuelType;
};

export type Trip = {
  id: string;
  date: string; // ISO date string
  startKM: number;
  endKM: number;
  fillUps: FillUp[];
  vehicleId?: string;
};

export function fuelUnit(ft: FuelType): string {
  if (ft === "cng") return "kg";
  if (ft === "ev") return "kWh";
  return "L";
}

export function efficiencyUnit(ft: FuelType): string {
  if (ft === "cng") return "km/kg";
  if (ft === "ev") return "km/kWh";
  return "km/L";
}

export function fuelLabel(ft: FuelType): string {
  if (ft === "cng") return "CNG";
  if (ft === "petrol") return "Petrol";
  if (ft === "diesel") return "Diesel";
  return "Electric";
}

export function calcTotalQuantity(fillUps: FillUp[]): number {
  return fillUps.reduce((sum, f) => {
    // For EV, quantity is stored directly (kWh)
    if (f.fuelType === "ev") return sum + (f.quantity || 0);
    return sum + (f.cost > 0 && f.rate > 0 ? f.cost / f.rate : 0);
  }, 0);
}

export function calcDifferenceKM(trip: Trip): number {
  return trip.endKM > 0 ? trip.endKM - trip.startKM : 0;
}

export function calcAverage(trip: Trip): number {
  const qty = calcTotalQuantity(trip.fillUps);
  const diff = calcDifferenceKM(trip);
  return diff > 0 && qty > 0 ? diff / qty : 0;
}
