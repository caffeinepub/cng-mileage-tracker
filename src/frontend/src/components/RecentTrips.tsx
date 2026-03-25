import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2 } from "lucide-react";
import { motion } from "motion/react";
import {
  type Trip,
  type Vehicle,
  calcAverage,
  calcDifferenceKM,
  calcTotalQuantity,
  efficiencyUnit,
  fuelUnit,
} from "../types";

interface RecentTripsProps {
  trips: Trip[];
  vehicles?: Vehicle[];
  onDelete: (id: string) => void;
}

const FUEL_BADGE_COLORS: Record<string, string> = {
  cng: "bg-green-500/15 text-green-700 border-green-500/30",
  petrol: "bg-orange-500/15 text-orange-700 border-orange-500/30",
  diesel: "bg-yellow-500/15 text-yellow-700 border-yellow-500/30",
  ev: "bg-blue-500/15 text-blue-700 border-blue-500/30",
};

export function RecentTrips({
  trips,
  vehicles = [],
  onDelete,
}: RecentTripsProps) {
  if (trips.length === 0) {
    return (
      <div
        data-ocid="trips.empty_state"
        className="bg-card rounded-xl border border-border shadow-card p-8 text-center"
      >
        <p className="text-muted-foreground text-sm">
          No trips logged yet. Add your first trip above!
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-card rounded-xl border border-border shadow-card overflow-hidden"
      data-ocid="trips.table"
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Date
              </TableHead>
              {vehicles.length > 0 && (
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  Vehicle
                </TableHead>
              )}
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                Start KM
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                End KM
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                Diff KM
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                Fuel
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                Average
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                Fill-ups
              </TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {trips.map((trip, i) => {
              const vehicle = vehicles.find((v) => v.id === trip.vehicleId);
              const ft = vehicle?.fuelType ?? "cng";
              const qty = calcTotalQuantity(trip.fillUps);
              const diff = calcDifferenceKM(trip);
              const avg = calcAverage(trip);
              const fu = fuelUnit(ft);
              const eu = efficiencyUnit(ft);
              return (
                <TableRow
                  key={trip.id}
                  className="hover:bg-muted/20"
                  data-ocid={`trips.row.${i + 1}` as any}
                >
                  <TableCell className="font-medium text-sm">
                    {new Date(trip.date).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  {vehicles.length > 0 && (
                    <TableCell className="text-sm">
                      {vehicle ? (
                        <Badge
                          variant="outline"
                          className={`text-xs ${FUEL_BADGE_COLORS[ft]}`}
                        >
                          {vehicle.name}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  )}
                  <TableCell className="text-right text-sm">
                    {trip.startKM.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {trip.endKM > 0 ? (
                      trip.endKM.toLocaleString()
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {diff > 0 ? (
                      diff.toLocaleString()
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {qty.toFixed(2)} {fu}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {avg > 0 ? (
                      <span className="font-semibold text-primary">
                        {avg.toFixed(2)} {eu}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {trip.fillUps.length}
                  </TableCell>
                  <TableCell>
                    <Button
                      data-ocid={`trips.delete_button.${i + 1}` as any}
                      variant="ghost"
                      size="icon"
                      className="w-7 h-7 text-muted-foreground hover:text-destructive"
                      onClick={() => onDelete(trip.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}
