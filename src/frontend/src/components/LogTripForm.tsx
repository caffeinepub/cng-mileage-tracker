import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FillUp, FuelType, Trip, Vehicle } from "../types";
import { efficiencyUnit, fuelLabel, fuelUnit } from "../types";

interface LogTripFormProps {
  onSave: (trip: Omit<Trip, "id">) => void;
  vehicles?: Vehicle[];
  vehicleId?: string;
}

const newFillUp = (fuelType: FuelType): FillUp => ({
  id: crypto.randomUUID(),
  cost: 0,
  rate: 0,
  quantity: 0,
  fuelType,
});

export function LogTripForm({
  onSave,
  vehicles = [],
  vehicleId,
}: LogTripFormProps) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [startKM, setStartKM] = useState("");
  const [endKM, setEndKM] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    vehicleId ?? vehicles[0]?.id ?? "",
  );
  const [fillUps, setFillUps] = useState<FillUp[]>(() => {
    const v = vehicles.find((v) => v.id === (vehicleId ?? vehicles[0]?.id));
    return [newFillUp(v?.fuelType ?? "cng")];
  });

  const activeVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const activeFuelType: FuelType = activeVehicle?.fuelType ?? "cng";
  const isEV = activeFuelType === "ev";
  const fu = fuelUnit(activeFuelType);
  const eu = efficiencyUnit(activeFuelType);
  const rateLabel =
    activeFuelType === "cng"
      ? "Rate (₹/kg)"
      : activeFuelType === "petrol"
        ? "Rate (₹/L)"
        : activeFuelType === "diesel"
          ? "Rate (₹/L)"
          : "";

  const handleVehicleChange = (id: string) => {
    setSelectedVehicleId(id);
    const v = vehicles.find((v) => v.id === id);
    setFillUps([newFillUp(v?.fuelType ?? "cng")]);
  };

  const updateFillUp = (
    id: string,
    field: "cost" | "rate" | "quantity",
    rawValue: string,
  ) => {
    const value = Number.parseFloat(rawValue) || 0;
    setFillUps((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const updated = { ...f, [field]: value };
        if (isEV) {
          // For EV, quantity is entered directly
          return updated;
        }
        const cost = field === "cost" ? value : f.cost;
        const rate = field === "rate" ? value : f.rate;
        updated.quantity = cost > 0 && rate > 0 ? cost / rate : 0;
        return updated;
      }),
    );
  };

  const addFillUp = () =>
    setFillUps((prev) => [...prev, newFillUp(activeFuelType)]);

  const removeFillUp = (id: string) => {
    if (fillUps.length <= 1) return;
    setFillUps((prev) => prev.filter((f) => f.id !== id));
  };

  const totalQuantity = fillUps.reduce((s, f) => {
    if (isEV) return s + (f.quantity || 0);
    return s + (f.cost > 0 && f.rate > 0 ? f.cost / f.rate : 0);
  }, 0);
  const startKMNum = Number.parseFloat(startKM) || 0;
  const endKMNum = Number.parseFloat(endKM) || 0;
  const diffKM = endKMNum > startKMNum ? endKMNum - startKMNum : 0;
  const average = diffKM > 0 && totalQuantity > 0 ? diffKM / totalQuantity : 0;

  const handleSave = () => {
    if (!date) {
      toast.error("Please select a date");
      return;
    }
    if (!startKM || startKMNum <= 0) {
      toast.error("Please enter a valid Start KM");
      return;
    }
    if (isEV) {
      if (fillUps.some((f) => f.quantity <= 0)) {
        toast.error("Please enter kWh for all fill-ups");
        return;
      }
    } else {
      if (fillUps.some((f) => f.cost <= 0 || f.rate <= 0)) {
        toast.error("Please fill in all fuel fill-up details");
        return;
      }
    }

    const computedFillUps = fillUps.map((f) => ({
      ...f,
      fuelType: activeFuelType,
      quantity: isEV
        ? f.quantity
        : f.cost > 0 && f.rate > 0
          ? f.cost / f.rate
          : 0,
    }));

    onSave({
      date,
      startKM: startKMNum,
      endKM: endKMNum,
      fillUps: computedFillUps,
      vehicleId: selectedVehicleId || undefined,
    });
    toast.success("Trip saved successfully!");
    setDate(today);
    setStartKM("");
    setEndKM("");
    setFillUps([newFillUp(activeFuelType)]);
  };

  return (
    <div className="space-y-5">
      {/* Vehicle picker */}
      {vehicles.length > 0 && (
        <div className="space-y-1.5">
          <Label htmlFor="vehicle-select" className="text-sm font-medium">
            Vehicle
          </Label>
          <Select value={selectedVehicleId} onValueChange={handleVehicleChange}>
            <SelectTrigger
              id="vehicle-select"
              data-ocid="trip.vehicle.select"
              className="bg-background"
            >
              <SelectValue placeholder="Select vehicle" />
            </SelectTrigger>
            <SelectContent>
              {vehicles.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name} — {fuelLabel(v.fuelType)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Date + KM row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="trip-date" className="text-sm font-medium">
            Date
          </Label>
          <Input
            id="trip-date"
            data-ocid="trip.date.input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="start-km" className="text-sm font-medium">
            Start KM
          </Label>
          <Input
            id="start-km"
            data-ocid="trip.start_km.input"
            type="number"
            min="0"
            placeholder="e.g. 12000"
            value={startKM}
            onChange={(e) => setStartKM(e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end-km" className="text-sm font-medium">
            End KM{" "}
            <span className="text-muted-foreground text-xs">(optional)</span>
          </Label>
          <Input
            id="end-km"
            data-ocid="trip.end_km.input"
            type="number"
            min="0"
            placeholder="e.g. 12400"
            value={endKM}
            onChange={(e) => setEndKM(e.target.value)}
            className="bg-background"
          />
        </div>
      </div>

      {/* Fill-ups */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            {isEV
              ? "Charging Sessions"
              : `${fuelLabel(activeFuelType)} Fill-ups`}
          </h3>
          <Button
            data-ocid="fillup.add_button"
            type="button"
            variant="outline"
            size="sm"
            onClick={addFillUp}
            className="gap-1.5 text-primary border-primary/30 hover:bg-primary/5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            {isEV ? "Add Session" : "Add Fill-up"}
          </Button>
        </div>

        {fillUps.map((fillUp, i) => (
          <div
            key={fillUp.id}
            className="bg-muted/50 rounded-lg p-3 space-y-3"
            data-ocid={`fillup.item.${i + 1}` as any}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {isEV ? `Session #${i + 1}` : `Fill-up #${i + 1}`}
              </span>
              {fillUps.length > 1 && (
                <button
                  data-ocid={`fillup.delete_button.${i + 1}` as any}
                  type="button"
                  onClick={() => removeFillUp(fillUp.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isEV ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Cost (₹)</Label>
                  <Input
                    data-ocid={`fillup.cost.input.${i + 1}` as any}
                    type="number"
                    min="0"
                    placeholder="200"
                    defaultValue={fillUp.cost > 0 ? fillUp.cost : ""}
                    onChange={(e) =>
                      updateFillUp(fillUp.id, "cost", e.target.value)
                    }
                    className="bg-background text-sm h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Units (kWh)</Label>
                  <Input
                    data-ocid={`fillup.quantity.input.${i + 1}` as any}
                    type="number"
                    min="0"
                    placeholder="5.0"
                    defaultValue={fillUp.quantity > 0 ? fillUp.quantity : ""}
                    onChange={(e) =>
                      updateFillUp(fillUp.id, "quantity", e.target.value)
                    }
                    className="bg-background text-sm h-9"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Cost (₹)</Label>
                  <Input
                    data-ocid={`fillup.cost.input.${i + 1}` as any}
                    type="number"
                    min="0"
                    placeholder="500"
                    defaultValue={fillUp.cost > 0 ? fillUp.cost : ""}
                    onChange={(e) =>
                      updateFillUp(fillUp.id, "cost", e.target.value)
                    }
                    className="bg-background text-sm h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">{rateLabel}</Label>
                  <Input
                    data-ocid={`fillup.rate.input.${i + 1}` as any}
                    type="number"
                    min="0"
                    placeholder="95"
                    defaultValue={fillUp.rate > 0 ? fillUp.rate : ""}
                    onChange={(e) =>
                      updateFillUp(fillUp.id, "rate", e.target.value)
                    }
                    className="bg-background text-sm h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Quantity ({fu})</Label>
                  <div
                    data-ocid={`fillup.quantity.${i + 1}` as any}
                    className="h-9 px-3 flex items-center rounded-md text-sm font-semibold bg-primary/10 text-primary border border-primary/20"
                  >
                    {fillUp.quantity > 0 ? fillUp.quantity.toFixed(2) : "--"}{" "}
                    {fu}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary chips */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-muted/60 px-3 py-2.5 text-center">
          <p className="text-xs text-muted-foreground mb-0.5">
            Total {isEV ? "kWh" : fu}
          </p>
          <p className="text-sm font-bold text-foreground">
            {totalQuantity > 0 ? `${totalQuantity.toFixed(2)} ${fu}` : "--"}
          </p>
        </div>
        <div className="rounded-lg bg-muted/60 px-3 py-2.5 text-center">
          <p className="text-xs text-muted-foreground mb-0.5">Difference KM</p>
          <p className="text-sm font-bold text-foreground">
            {diffKM > 0 ? `${diffKM.toFixed(0)} km` : "--"}
          </p>
        </div>
        <div
          className={`rounded-lg px-3 py-2.5 text-center ${
            average > 0 ? "bg-primary/10" : "bg-muted/60"
          }`}
        >
          <p className="text-xs text-muted-foreground mb-0.5">Average</p>
          <p
            className={`text-sm font-bold ${
              average > 0 ? "text-primary" : "text-foreground"
            }`}
          >
            {average > 0 ? `${average.toFixed(2)} ${eu}` : "--"}
          </p>
        </div>
      </div>

      <Button
        data-ocid="trip.save_button"
        type="button"
        onClick={handleSave}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-11"
      >
        Save Trip
      </Button>
    </div>
  );
}
