import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Trash2 } from "lucide-react";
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

interface HistoryProps {
  trips: Trip[];
  vehicles: Vehicle[];
  onDelete: (id: string) => void;
}

function exportCSV(trips: Trip[], vehicles: Vehicle[]) {
  const headers = [
    "Trip #",
    "Date",
    "Vehicle",
    "Start KM",
    "End KM",
    "Diff KM",
    "Total Fuel",
    "Unit",
    "Total Cost (Rs)",
    "Average",
    "Eff Unit",
    "Fill-ups count",
  ];
  const rows = trips.map((trip, i) => {
    const diff = calcDifferenceKM(trip);
    const qty = calcTotalQuantity(trip.fillUps);
    const avg = calcAverage(trip);
    const cost = trip.fillUps.reduce((s, f) => s + f.cost, 0);
    const vehicle = vehicles.find((v) => v.id === trip.vehicleId);
    const ft = vehicle?.fuelType ?? "cng";
    return [
      trips.length - i,
      trip.date,
      vehicle?.name ?? "",
      trip.startKM,
      trip.endKM > 0 ? trip.endKM : "",
      diff > 0 ? diff : "",
      qty.toFixed(2),
      fuelUnit(ft),
      cost.toFixed(2),
      avg > 0 ? avg.toFixed(2) : "",
      efficiencyUnit(ft),
      trip.fillUps.length,
    ];
  });

  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fuelmate-trips.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function History({ trips, vehicles, onDelete }: HistoryProps) {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-start justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Trip History</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All {trips.length} recorded trips
          </p>
        </div>
        {trips.length > 0 && (
          <Button
            data-ocid="history.export.button"
            variant="outline"
            size="sm"
            className="flex items-center gap-2 shrink-0"
            onClick={() => exportCSV(trips, vehicles)}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        )}
      </motion.div>

      {trips.length === 0 ? (
        <div
          data-ocid="history.empty_state"
          className="bg-card rounded-xl border border-border shadow-card p-12 text-center"
        >
          <p className="text-muted-foreground">
            No trips recorded yet. Go to Dashboard to log your first trip.
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-card rounded-xl border border-border shadow-card overflow-hidden"
          data-ocid="history.table"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    #
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Vehicle
                  </TableHead>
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
                    Fuel Used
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
                      data-ocid={`history.row.${i + 1}` as any}
                    >
                      <TableCell className="text-sm text-muted-foreground font-medium">
                        {trips.length - i}
                      </TableCell>
                      <TableCell className="font-medium text-sm">
                        {new Date(trip.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {vehicle ? (
                          <span className="font-medium text-foreground">
                            {vehicle.name}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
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
                          data-ocid={`history.delete_button.${i + 1}` as any}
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
      )}
    </main>
  );
}
