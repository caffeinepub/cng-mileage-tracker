import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { motion } from "motion/react";
import {
  type Trip,
  type Vehicle,
  calcDifferenceKM,
  calcTotalQuantity,
} from "../types";

interface MonthlySummaryProps {
  trips: Trip[];
  vehicles: Vehicle[];
}

interface MonthData {
  label: string;
  sortKey: string;
  totalTrips: number;
  totalKM: number;
  totalCNG: number;
  totalCost: number;
  avgKmKg: number;
  costPerKm: number;
}

export function MonthlySummary({ trips, vehicles }: MonthlySummaryProps) {
  const monthMap = new Map<string, MonthData>();

  for (const trip of trips) {
    const d = new Date(trip.date);
    const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });

    const existing = monthMap.get(sortKey);
    const km = calcDifferenceKM(trip);
    const cng = calcTotalQuantity(trip.fillUps);
    const cost = trip.fillUps.reduce((s, f) => s + f.cost, 0);

    if (existing) {
      existing.totalTrips += 1;
      existing.totalKM += km;
      existing.totalCNG += cng;
      existing.totalCost += cost;
      existing.avgKmKg =
        existing.totalCNG > 0 ? existing.totalKM / existing.totalCNG : 0;
      existing.costPerKm =
        existing.totalKM > 0 ? existing.totalCost / existing.totalKM : 0;
    } else {
      monthMap.set(sortKey, {
        label,
        sortKey,
        totalTrips: 1,
        totalKM: km,
        totalCNG: cng,
        totalCost: cost,
        avgKmKg: cng > 0 ? km / cng : 0,
        costPerKm: km > 0 ? cost / km : 0,
      });
    }
  }

  const months = Array.from(monthMap.values()).sort((a, b) =>
    b.sortKey.localeCompare(a.sortKey),
  );

  // Get vehicle name for a trip (for optional future grouping)
  const getVehicleName = (id?: string) =>
    vehicles.find((v) => v.id === id)?.name ?? "—";
  void getVehicleName; // suppress unused warning – kept for future use

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Monthly Summary</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Aggregated fuel usage grouped by month
        </p>
      </motion.div>

      {months.length === 0 ? (
        <div
          data-ocid="monthly.empty_state"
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
          data-ocid="monthly.table"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="text-xs font-semibold uppercase tracking-wide">
                    Month
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Trips
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Total KM
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Fuel Used
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Total Cost (₹)
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Cost/KM (₹)
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right">
                    Avg Efficiency
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {months.map((m, i) => (
                  <TableRow
                    key={m.sortKey}
                    className="hover:bg-muted/20"
                    data-ocid={`monthly.row.${i + 1}` as any}
                  >
                    <TableCell className="font-semibold text-sm">
                      {m.label}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {m.totalTrips}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {m.totalKM > 0 ? (
                        m.totalKM.toLocaleString()
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {m.totalCNG.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      ₹
                      {m.totalCost.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {m.costPerKm > 0 ? (
                        <span className="font-semibold text-orange-500">
                          ₹{m.costPerKm.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {m.avgKmKg > 0 ? (
                        <span className="font-semibold text-primary">
                          {m.avgKmKg.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </motion.div>
      )}
    </main>
  );
}
