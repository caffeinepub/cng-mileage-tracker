import { Car, Fuel, Route, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import {
  type FuelType,
  type Trip,
  calcAverage,
  calcDifferenceKM,
  calcTotalQuantity,
  efficiencyUnit,
  fuelUnit,
} from "../types";

interface KPICardsProps {
  trips: Trip[];
  fuelType?: FuelType;
}

export function KPICards({ trips, fuelType = "cng" }: KPICardsProps) {
  const totalTrips = trips.length;
  const totalFuel = trips.reduce(
    (sum, t) => sum + calcTotalQuantity(t.fillUps),
    0,
  );
  const totalDistance = trips.reduce((sum, t) => sum + calcDifferenceKM(t), 0);
  const overallAverage = totalFuel > 0 ? totalDistance / totalFuel : 0;

  const fu = fuelUnit(fuelType);
  const eu = efficiencyUnit(fuelType);

  const cards = [
    {
      label: "Total Trips",
      value: totalTrips.toString(),
      unit: "trips",
      icon: Car,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Total Fuel Used",
      value: totalFuel.toFixed(1),
      unit: fu,
      icon: Fuel,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Total Distance",
      value: totalDistance.toFixed(0),
      unit: "km",
      icon: Route,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Overall Average",
      value: overallAverage.toFixed(2),
      unit: eu,
      icon: TrendingUp,
      color: "text-accent",
      bg: "bg-accent/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08, duration: 0.4 }}
          className="bg-card rounded-xl p-5 shadow-card border border-border"
          data-ocid={`kpi.card.${i + 1}` as any}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">
              {card.label}
            </span>
            <div
              className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}
            >
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-foreground">
              {card.value}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {card.unit}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
