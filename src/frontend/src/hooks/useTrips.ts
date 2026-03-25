import { useEffect, useState } from "react";
import type { Trip } from "../types";

const STORAGE_KEY = "cng_fuelmate_trips";

const SAMPLE_TRIPS: Trip[] = [
  {
    id: "sample-1",
    date: "2026-03-10",
    startKM: 12000,
    endKM: 12420,
    vehicleId: "v1",
    fillUps: [
      { id: "f1", cost: 500, rate: 95, quantity: 500 / 95 },
      { id: "f2", cost: 300, rate: 96, quantity: 300 / 96 },
    ],
  },
  {
    id: "sample-2",
    date: "2026-03-17",
    startKM: 12420,
    endKM: 12810,
    vehicleId: "v1",
    fillUps: [{ id: "f3", cost: 760, rate: 94, quantity: 760 / 94 }],
  },
  {
    id: "sample-3",
    date: "2026-03-22",
    startKM: 12810,
    endKM: 13190,
    vehicleId: "v1",
    fillUps: [
      { id: "f4", cost: 450, rate: 97, quantity: 450 / 97 },
      { id: "f5", cost: 380, rate: 97, quantity: 380 / 97 },
    ],
  },
];

export function useTrips() {
  const [trips, setTrips] = useState<Trip[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Trip[];
        return parsed.length > 0 ? parsed : SAMPLE_TRIPS;
      }
    } catch {
      // ignore
    }
    return SAMPLE_TRIPS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  }, [trips]);

  const addTrip = (trip: Omit<Trip, "id">) => {
    const newTrip: Trip = { ...trip, id: crypto.randomUUID() };
    setTrips((prev) => [newTrip, ...prev]);
    return newTrip;
  };

  const deleteTrip = (id: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
  };

  return { trips, addTrip, deleteTrip };
}
