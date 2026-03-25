import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  type FuelType,
  type Trip,
  calcAverage,
  efficiencyUnit,
} from "../types";

interface AverageTrendChartProps {
  trips: Trip[];
  fuelType?: FuelType;
}

export function AverageTrendChart({
  trips,
  fuelType = "cng",
}: AverageTrendChartProps) {
  const eu = efficiencyUnit(fuelType);

  const chartConfig: ChartConfig = {
    average: {
      label: `Avg ${eu}`,
      color: "oklch(var(--primary))",
    },
  };

  const completeTrips = trips
    .filter((t) => t.endKM > 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const data = completeTrips.map((trip) => ({
    date: new Date(trip.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
    average: Math.round(calcAverage(trip) * 100) / 100,
  }));

  if (completeTrips.length < 2) {
    return (
      <Card className="border border-border shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Average Mileage Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-2">
            <TrendingUp className="h-8 w-8 opacity-30" />
            <p className="text-sm">Not enough data</p>
            <p className="text-xs opacity-70">
              Complete at least 2 trips to see your trend
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-border shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Average Mileage Trend
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-56 w-full">
          <LineChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${Number(v).toFixed(1)}`}
              domain={["auto", "auto"]}
              width={36}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} ${eu}`,
                    "Average",
                  ]}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="average"
              stroke="var(--color-average)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--color-average)", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
