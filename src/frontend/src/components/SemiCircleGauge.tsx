interface SemiCircleGaugeProps {
  value: number;
  max?: number;
  unit?: string;
  label?: string;
}

export function SemiCircleGauge({
  value,
  max = 30,
  unit = "km/kg",
  label = "Current Average",
}: SemiCircleGaugeProps) {
  const clampedValue = Math.min(value, max);
  const percent = max > 0 ? clampedValue / max : 0;

  const cx = 100;
  const cy = 100;
  const r = 80;
  const startAngle = 180;
  const endAngle = 0;
  const totalArc = 180;
  const sweepAngle = percent * totalArc;

  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const arcStart = {
    x: cx + r * Math.cos(toRad(startAngle)),
    y: cy + r * Math.sin(toRad(startAngle)),
  };
  const arcEnd = {
    x: cx + r * Math.cos(toRad(startAngle + sweepAngle)),
    y: cy + r * Math.sin(toRad(startAngle + sweepAngle)),
  };
  const bgEnd = {
    x: cx + r * Math.cos(toRad(endAngle)),
    y: cy + r * Math.sin(toRad(endAngle)),
  };

  const bgPath = `M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 0 1 ${bgEnd.x} ${bgEnd.y}`;
  const fgPath =
    sweepAngle > 0
      ? `M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 ${sweepAngle > 180 ? 1 : 0} 1 ${arcEnd.x} ${arcEnd.y}`
      : "";

  const getRating = () => {
    if (value === 0) return { text: "No Data", color: "text-muted-foreground" };
    if (value >= 25) return { text: "Excellent", color: "text-primary" };
    if (value >= 20) return { text: "Good", color: "text-primary" };
    if (value >= 15) return { text: "Average", color: "text-accent" };
    return { text: "Low", color: "text-destructive" };
  };

  const rating = getRating();

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48">
        <svg
          viewBox="20 20 160 100"
          className="w-full overflow-visible"
          role="img"
          aria-label={`Mileage gauge showing ${value > 0 ? value.toFixed(1) : "no data"} ${unit}`}
        >
          <title>{`Mileage gauge: ${value > 0 ? value.toFixed(1) : "--"} ${unit}`}</title>
          <path
            d={bgPath}
            fill="none"
            stroke="oklch(var(--border))"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {fgPath && (
            <path
              d={fgPath}
              fill="none"
              stroke="oklch(var(--primary))"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
          <text
            x={cx}
            y={cy - 5}
            textAnchor="middle"
            fontSize="24"
            fontWeight="700"
            fill="oklch(var(--foreground))"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {value > 0 ? value.toFixed(1) : "--"}
          </text>
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fontSize="10"
            fill="oklch(var(--muted-foreground))"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {unit}
          </text>
          <text
            x="25"
            y="110"
            fontSize="9"
            fill="oklch(var(--muted-foreground))"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            0
          </text>
          <text
            x="168"
            y="110"
            fontSize="9"
            fill="oklch(var(--muted-foreground))"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {max}
          </text>
        </svg>
      </div>
      <p className="text-sm font-semibold text-foreground mt-1">{label}</p>
      <span className={`text-xs font-medium mt-0.5 ${rating.color}`}>
        {rating.text}
      </span>
    </div>
  );
}
