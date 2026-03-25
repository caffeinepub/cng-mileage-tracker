import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { type Trip, type Vehicle, calcAverage, efficiencyUnit } from "../types";

interface VehicleComparisonProps {
  vehicles: Vehicle[];
  trips: Trip[];
}

const BAR_COLORS = [
  "oklch(var(--primary))",
  "oklch(var(--accent))",
  "#f97316",
  "#8b5cf6",
  "#14b8a6",
];

export function VehicleComparison({ vehicles, trips }: VehicleComparisonProps) {
  const data = vehicles
    .map((v) => {
      const vTrips = trips.filter((t) => t.vehicleId === v.id && t.endKM > 0);
      if (vTrips.length === 0) return null;
      const avg =
        vTrips.reduce((s, t) => s + calcAverage(t), 0) / vTrips.length;
      return {
        name: v.name,
        avg: Math.round(avg * 100) / 100,
        unit: efficiencyUnit(v.fuelType),
        trips: vTrips.length,
      };
    })
    .filter(Boolean) as {
    name: string;
    avg: number;
    unit: string;
    trips: number;
  }[];

  const hasEnoughData = data.length >= 2;

  return (
    <Card className="border border-border shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <BarChart2 className="h-4 w-4 text-primary" />
          Vehicle Mileage Comparison
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasEnoughData ? (
          <div
            data-ocid="comparison.empty_state"
            className="flex flex-col items-center justify-center h-44 text-muted-foreground gap-2"
          >
            <BarChart2 className="h-8 w-8 opacity-30" />
            <p className="text-sm">Not enough data</p>
            <p className="text-xs opacity-70">
              At least 2 vehicles need completed trips to compare
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v.toFixed(1)}
                  width={36}
                />
                <Tooltip
                  formatter={(value, _name, props) => [
                    `${Number(value).toFixed(2)} ${props.payload?.unit ?? ""}`,
                    "Avg Mileage",
                  ]}
                  labelFormatter={(label) => {
                    const item = data.find((d) => d.name === label);
                    return `${label} (${item?.trips ?? 0} trips)`;
                  }}
                  contentStyle={{
                    background: "oklch(var(--card))",
                    border: "1px solid oklch(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                  {data.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={BAR_COLORS[i % BAR_COLORS.length]}
                    />
                  ))}
                  <LabelList
                    dataKey="avg"
                    position="top"
                    formatter={(v: number) => v.toFixed(1)}
                    style={{ fontSize: 11, fill: "oklch(var(--foreground))" }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
