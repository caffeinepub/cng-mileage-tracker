import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, CheckCircle2, Target } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  type FuelType,
  type Trip,
  type Vehicle,
  calcAverage,
  efficiencyUnit,
  fuelLabel,
} from "../types";
import { AverageTrendChart } from "./AverageTrendChart";
import { KPICards } from "./KPICards";
import { LogTripForm } from "./LogTripForm";
import { RecentTrips } from "./RecentTrips";
import { SemiCircleGauge } from "./SemiCircleGauge";

const TARGET_KEY = "cng_target_kmkg";

const FUEL_BADGE_COLORS: Record<FuelType, string> = {
  cng: "bg-green-500/15 text-green-700 border-green-500/30",
  petrol: "bg-orange-500/15 text-orange-700 border-orange-500/30",
  diesel: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
  ev: "bg-blue-500/15 text-blue-700 border-blue-500/30",
};

interface DashboardProps {
  trips: Trip[];
  vehicles: Vehicle[];
  activeVehicleId: string;
  onVehicleChange: (id: string) => void;
  onAddTrip: (trip: Omit<Trip, "id">) => void;
  onDeleteTrip: (id: string) => void;
}

export function Dashboard({
  trips,
  vehicles,
  activeVehicleId,
  onVehicleChange,
  onAddTrip,
  onDeleteTrip,
}: DashboardProps) {
  const [targetInput, setTargetInput] = useState("");
  const [target, setTarget] = useState<number | null>(() => {
    const saved = localStorage.getItem(TARGET_KEY);
    return saved ? Number.parseFloat(saved) : null;
  });

  const activeVehicle =
    vehicles.find((v) => v.id === activeVehicleId) ?? vehicles[0];
  const activeFuelType: FuelType = activeVehicle?.fuelType ?? "cng";
  const effUnit = efficiencyUnit(activeFuelType);

  // Filter trips to the active vehicle
  const filteredTrips = activeVehicle
    ? trips.filter((t) => t.vehicleId === activeVehicle.id)
    : trips;

  const latestCompleteTrip = filteredTrips.find((t) => t.endKM > 0);
  const currentAverage = latestCompleteTrip
    ? calcAverage(latestCompleteTrip)
    : 0;

  const handleSaveTarget = () => {
    const val = Number.parseFloat(targetInput);
    if (!Number.isNaN(val) && val > 0) {
      localStorage.setItem(TARGET_KEY, val.toString());
      setTarget(val);
      setTargetInput("");
    }
  };

  const handleClearTarget = () => {
    localStorage.removeItem(TARGET_KEY);
    setTarget(null);
    setTargetInput("");
  };

  const isBelowTarget =
    target !== null && currentAverage > 0 && currentAverage < target;
  const isMeetingTarget =
    target !== null && currentAverage > 0 && currentAverage >= target;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your vehicle mileage and expenses
        </p>
      </motion.div>

      {/* Vehicle Selector */}
      {vehicles.length > 0 && (
        <section aria-label="Vehicle Selector">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground mr-1">
              Vehicle:
            </span>
            {vehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                data-ocid="dashboard.vehicle.tab"
                onClick={() => onVehicleChange(v.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                  activeVehicle?.id === v.id
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-muted/50 text-muted-foreground border-border hover:bg-muted hover:text-foreground"
                }`}
              >
                {v.name}
                <Badge
                  variant="outline"
                  className={`text-[10px] px-1.5 py-0 h-4 ${
                    activeVehicle?.id === v.id
                      ? "bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30"
                      : FUEL_BADGE_COLORS[v.fuelType]
                  }`}
                >
                  {fuelLabel(v.fuelType)}
                </Badge>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* KPI Cards */}
      <section aria-label="Quick Summary">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Quick Summary
        </h2>
        <KPICards trips={filteredTrips} fuelType={activeFuelType} />

        {/* Target Alert */}
        {(isBelowTarget || isMeetingTarget) && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-3"
          >
            {isBelowTarget ? (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium"
                data-ocid="dashboard.error_state"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Below target:{" "}
                  <strong>
                    {currentAverage.toFixed(2)} {effUnit}
                  </strong>{" "}
                  — Target:{" "}
                  <strong>
                    {target} {effUnit}
                  </strong>
                </span>
              </div>
            ) : (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 text-sm font-medium"
                data-ocid="dashboard.success_state"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Meeting target:{" "}
                  <strong>
                    {currentAverage.toFixed(2)} {effUnit}
                  </strong>{" "}
                  — Target:{" "}
                  <strong>
                    {target} {effUnit}
                  </strong>
                </span>
              </div>
            )}
          </motion.div>
        )}
      </section>

      {/* Log form + Gauge */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card className="shadow-card border border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold">
                Log New Trip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <LogTripForm
                onSave={onAddTrip}
                vehicles={vehicles}
                vehicleId={activeVehicle?.id}
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex flex-col gap-6"
        >
          <Card className="shadow-card border border-border flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Current Mileage
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-4">
              <SemiCircleGauge
                value={currentAverage}
                max={30}
                unit={effUnit}
                label={`Latest Trip — ${effUnit}`}
              />
              {latestCompleteTrip && (
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Based on trip of{" "}
                  {new Date(latestCompleteTrip.date).toLocaleDateString(
                    "en-IN",
                    { day: "numeric", month: "short", year: "numeric" },
                  )}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Target Setting Card */}
          <Card
            className="shadow-card border border-border"
            data-ocid="dashboard.panel"
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Target Mileage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {target !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Current target
                  </span>
                  <Badge
                    variant="outline"
                    className="font-semibold text-primary border-primary/40"
                  >
                    {target} {effUnit}
                  </Badge>
                </div>
              )}
              <div className="space-y-2">
                <Label
                  htmlFor="target-input"
                  className="text-xs text-muted-foreground"
                >
                  {target !== null
                    ? `Update target (${effUnit})`
                    : `Set target (${effUnit})`}
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="target-input"
                    type="number"
                    min="1"
                    step="0.5"
                    placeholder="e.g. 20"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    className="h-8 text-sm"
                    data-ocid="dashboard.input"
                    onKeyDown={(e) => e.key === "Enter" && handleSaveTarget()}
                  />
                  <Button
                    size="sm"
                    onClick={handleSaveTarget}
                    disabled={
                      !targetInput ||
                      Number.isNaN(Number.parseFloat(targetInput))
                    }
                    className="h-8 px-3 text-xs"
                    data-ocid="dashboard.save_button"
                  >
                    Save
                  </Button>
                </div>
              </div>
              {target !== null && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearTarget}
                  className="h-7 text-xs text-muted-foreground hover:text-destructive w-full"
                  data-ocid="dashboard.delete_button"
                >
                  Clear target
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </section>

      {/* Mileage Trend Chart */}
      <section aria-label="Mileage Trend">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Mileage Trend
        </h2>
        <AverageTrendChart trips={filteredTrips} fuelType={activeFuelType} />
      </section>

      {/* Recent Trips */}
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Recent Activity
        </h2>
        <RecentTrips
          trips={filteredTrips.slice(0, 5)}
          vehicles={vehicles}
          onDelete={onDeleteTrip}
        />
      </section>
    </main>
  );
}
