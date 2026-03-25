import { useEffect, useState } from "react";
import type { Vehicle } from "../types";

const STORAGE_KEY = "fuelmate_vehicles";

const SAMPLE_VEHICLES: Vehicle[] = [
  { id: "v1", name: "My Car", fuelType: "cng" },
  { id: "v2", name: "Scooter", fuelType: "petrol" },
  { id: "v3", name: "EV Bike", fuelType: "ev" },
];

export function useVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Vehicle[];
        return parsed.length > 0 ? parsed : SAMPLE_VEHICLES;
      }
    } catch {
      // ignore
    }
    return SAMPLE_VEHICLES;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
  }, [vehicles]);

  const addVehicle = (v: Omit<Vehicle, "id">) => {
    const newV: Vehicle = { ...v, id: crypto.randomUUID() };
    setVehicles((prev) => [...prev, newV]);
    return newV;
  };

  const updateVehicle = (updated: Vehicle) => {
    setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  };

  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  return { vehicles, addVehicle, updateVehicle, deleteVehicle };
}
