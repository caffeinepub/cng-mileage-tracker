import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Car, Edit2, PlusCircle, Trash2, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type FuelType,
  type Trip,
  type Vehicle,
  calcAverage,
  efficiencyUnit,
  fuelLabel,
} from "../types";

interface VehicleManagerProps {
  vehicles: Vehicle[];
  trips: Trip[];
  onAdd: (v: Omit<Vehicle, "id">) => void;
  onUpdate: (v: Vehicle) => void;
  onDelete: (id: string) => void;
}

const FUEL_BADGE_COLORS: Record<FuelType, string> = {
  cng: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30",
  petrol:
    "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30",
  diesel:
    "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
  ev: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
};

const FUEL_ICONS: Record<FuelType, React.ReactNode> = {
  cng: <span className="text-base">⛽</span>,
  petrol: <span className="text-base">🛢️</span>,
  diesel: <span className="text-base">🔧</span>,
  ev: <Zap className="w-4 h-4" />,
};

export function VehicleManager({
  vehicles,
  trips,
  onAdd,
  onUpdate,
  onDelete,
}: VehicleManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [name, setName] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("cng");

  const resetForm = () => {
    setName("");
    setFuelType("cng");
    setShowAddForm(false);
    setEditingVehicle(null);
  };

  const handleAdd = () => {
    if (!name.trim()) {
      toast.error("Please enter a vehicle name");
      return;
    }
    onAdd({ name: name.trim(), fuelType });
    toast.success("Vehicle added!");
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingVehicle) return;
    if (!name.trim()) {
      toast.error("Please enter a vehicle name");
      return;
    }
    onUpdate({ ...editingVehicle, name: name.trim(), fuelType });
    toast.success("Vehicle updated!");
    resetForm();
  };

  const startEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setName(v.name);
    setFuelType(v.fuelType);
    setShowAddForm(false);
  };

  const vehicleTrips = (id: string) => trips.filter((t) => t.vehicleId === id);

  const vehicleAvg = (id: string) => {
    const vTrips = vehicleTrips(id).filter((t) => t.endKM > 0);
    if (vTrips.length === 0) return null;
    const total = vTrips.reduce((s, t) => s + calcAverage(t), 0);
    return total / vTrips.length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-foreground">My Vehicles</h2>
          <p className="text-sm text-muted-foreground">
            {vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        {!showAddForm && !editingVehicle && (
          <Button
            data-ocid="vehicles.open_modal_button"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowAddForm(true)}
          >
            <PlusCircle className="w-4 h-4" />
            Add Vehicle
          </Button>
        )}
      </div>

      {/* Add/Edit inline form */}
      {(showAddForm || editingVehicle) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-xl p-5 shadow-card space-y-4"
          data-ocid="vehicles.panel"
        >
          <h3 className="text-sm font-semibold">
            {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="vehicle-name" className="text-xs">
                Vehicle Name
              </Label>
              <Input
                id="vehicle-name"
                data-ocid="vehicles.input"
                placeholder="e.g. My Car, Family SUV"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="vehicle-fuel" className="text-xs">
                Fuel Type
              </Label>
              <Select
                value={fuelType}
                onValueChange={(v) => setFuelType(v as FuelType)}
              >
                <SelectTrigger
                  id="vehicle-fuel"
                  data-ocid="vehicles.select"
                  className="bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cng">⛽ CNG</SelectItem>
                  <SelectItem value="petrol">🛢️ Petrol</SelectItem>
                  <SelectItem value="diesel">🔧 Diesel</SelectItem>
                  <SelectItem value="ev">⚡ Electric (EV)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={resetForm}
              data-ocid="vehicles.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={editingVehicle ? handleUpdate : handleAdd}
              data-ocid="vehicles.save_button"
            >
              {editingVehicle ? "Update" : "Save Vehicle"}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Vehicle Cards */}
      {vehicles.length === 0 ? (
        <div
          data-ocid="vehicles.empty_state"
          className="bg-card rounded-xl border border-border shadow-card p-12 text-center"
        >
          <Car className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No vehicles yet. Add your first vehicle above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v, i) => {
            const tripCount = vehicleTrips(v.id).length;
            const avg = vehicleAvg(v.id);
            return (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-ocid={`vehicles.item.${i + 1}` as any}
              >
                <Card className="border border-border shadow-card hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Car className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm text-foreground">
                            {v.name}
                          </h3>
                          <Badge
                            variant="outline"
                            className={`text-xs mt-0.5 ${FUEL_BADGE_COLORS[v.fuelType]}`}
                          >
                            {FUEL_ICONS[v.fuelType]}
                            <span className="ml-1">
                              {fuelLabel(v.fuelType)}
                            </span>
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 text-muted-foreground hover:text-foreground"
                          onClick={() => startEdit(v)}
                          data-ocid={`vehicles.edit_button.${i + 1}` as any}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(v)}
                          data-ocid={`vehicles.delete_button.${i + 1}` as any}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
                        <p className="text-xs text-muted-foreground mb-0.5">
                          Trips
                        </p>
                        <p className="text-sm font-bold text-foreground">
                          {tripCount}
                        </p>
                      </div>
                      <div className="rounded-lg bg-primary/8 px-3 py-2 text-center">
                        <p className="text-xs text-muted-foreground mb-0.5">
                          Avg Mileage
                        </p>
                        <p className="text-sm font-bold text-primary">
                          {avg !== null
                            ? `${avg.toFixed(1)} ${efficiencyUnit(v.fuelType)}`
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent data-ocid="vehicles.dialog">
          <DialogHeader>
            <DialogTitle>Delete Vehicle</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This won't delete existing
              trips but they will no longer be linked to this vehicle.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="vehicles.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  onDelete(deleteTarget.id);
                  toast.success(`${deleteTarget.name} deleted`);
                  setDeleteTarget(null);
                }
              }}
              data-ocid="vehicles.confirm_button"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
