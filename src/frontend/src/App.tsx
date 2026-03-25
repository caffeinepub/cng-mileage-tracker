import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { History } from "./components/History";
import { MonthlySummary } from "./components/MonthlySummary";
import { VehicleComparison } from "./components/VehicleComparison";
import { VehicleManager } from "./components/VehicleManager";
import { useTrips } from "./hooks/useTrips";
import { useVehicles } from "./hooks/useVehicles";

export type Tab = "dashboard" | "history" | "monthly" | "vehicles";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const { trips, addTrip, deleteTrip } = useTrips();
  const { vehicles, addVehicle, updateVehicle, deleteVehicle } = useVehicles();
  const [activeVehicleId, setActiveVehicleId] = useState<string>(
    () => vehicles[0]?.id ?? "",
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1">
        {activeTab === "dashboard" && (
          <Dashboard
            trips={trips}
            vehicles={vehicles}
            activeVehicleId={activeVehicleId}
            onVehicleChange={setActiveVehicleId}
            onAddTrip={addTrip}
            onDeleteTrip={deleteTrip}
          />
        )}
        {activeTab === "history" && (
          <History trips={trips} vehicles={vehicles} onDelete={deleteTrip} />
        )}
        {activeTab === "monthly" && (
          <MonthlySummary trips={trips} vehicles={vehicles} />
        )}
        {activeTab === "vehicles" && (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Vehicles</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your vehicles and compare fuel efficiency
              </p>
            </div>
            <VehicleManager
              vehicles={vehicles}
              trips={trips}
              onAdd={addVehicle}
              onUpdate={updateVehicle}
              onDelete={deleteVehicle}
            />
            <VehicleComparison vehicles={vehicles} trips={trips} />
          </main>
        )}
      </div>

      <Footer />
      <Toaster position="top-right" richColors />
    </div>
  );
}
