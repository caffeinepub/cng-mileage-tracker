# CNG FuelMate — Multi-Vehicle & Multi-Fuel Support

## Current State
- All trips are stored in a flat list with no vehicle association
- Only CNG fuel type is supported (cost, rate, quantity in kg)
- App has 3 tabs: Dashboard, History, Monthly
- Types: `FillUp` (id, cost, rate, quantity) and `Trip` (id, date, startKM, endKM, fillUps[])
- Data stored in localStorage key `cng_fuelmate_trips`
- Header has 3 nav tabs, Logo says "CNG FuelMate"

## Requested Changes (Diff)

### Add
- `Vehicle` type: `{ id, name, fuelType: 'cng' | 'petrol' | 'diesel' | 'ev', nickname? }`
- `useVehicles` hook: CRUD for vehicles in localStorage (`fuelmate_vehicles`)
- New **Vehicles** tab in the app with:
  - Vehicle list (cards showing name, fuel type badge, stats: total trips, avg mileage)
  - Add/Edit vehicle form (name, fuel type selector)
  - Delete vehicle with confirmation
- **Comparison view**: bar/grouped chart comparing average mileage across all vehicles
- Associate trips with a vehicle: add `vehicleId` field to `Trip` type
- Fuel-type-aware `FillUp` fields:
  - **CNG**: cost (₹), rate (₹/kg) → quantity in kg, efficiency in km/kg
  - **Petrol/Diesel**: cost (₹), rate (₹/L) → quantity in liters, efficiency in km/L
  - **EV**: cost (₹), units (kWh) → efficiency in km/kWh (no rate field — cost & kWh entered directly)
- `LogTripForm` gets a vehicle selector dropdown (required) before filling trip details
- Fuel unit labels update based on selected vehicle's fuel type (kg → L for petrol/diesel, kWh for EV)
- Summary chip label updates: "km/kg" → "km/L" or "km/kWh" depending on fuel type
- Header app name updated to "FuelMate" (fuel-type agnostic)
- `SemiCircleGauge` unit label should reflect active vehicle's fuel type
- Target mileage card unit label should reflect active vehicle's fuel type

### Modify
- `types.ts`: Add `FuelType` union, `Vehicle` type, add `vehicleId` to `Trip`, add `fuelType` to `FillUp` (optional, derived from vehicle)
- `useTrips.ts`: Keep existing logic, sample data updated to include vehicleId references to sample vehicles
- `App.tsx`: Add `vehicles` tab, pass active vehicle context down, wire `useVehicles`
- `Header.tsx`: Add 4th nav tab "Vehicles", update logo text
- `Dashboard.tsx`: Add vehicle selector, filter trips by selected vehicle, pass fuel type to child components
- `LogTripForm.tsx`: Add vehicle picker, adapt fill-up labels based on fuel type
- `KPICards.tsx`, `AverageTrendChart.tsx`, `RecentTrips.tsx`: Accept and show fuel-type-aware units
- `MonthlySummary.tsx`, `History.tsx`: Show vehicle name column, filter by vehicle

### Remove
- Nothing removed, only extended

## Implementation Plan
1. Update `types.ts` with `FuelType`, `Vehicle`, updated `Trip` and `FillUp` types, helper for unit label
2. Create `useVehicles.ts` hook with localStorage CRUD and sample vehicles
3. Create `VehicleManager.tsx` — vehicle list + add/edit form + delete
4. Create `VehicleComparison.tsx` — bar chart comparing avg mileage per vehicle
5. Update `useTrips.ts` sample data to include vehicleIds
6. Update `App.tsx` — add vehicles tab, active vehicle state (global selector), wire useVehicles
7. Update `Header.tsx` — add Vehicles tab, update logo name
8. Update `LogTripForm.tsx` — vehicle picker + fuel-type-aware field labels
9. Update `Dashboard.tsx` — filter by active vehicle, pass fuelType to KPICards, Gauge, Chart
10. Update `History.tsx`, `MonthlySummary.tsx` — vehicle name column, optional filter
11. Update `KPICards.tsx`, `AverageTrendChart.tsx` — accept fuelType prop, show correct units
