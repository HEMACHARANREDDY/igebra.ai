import { cn } from "@/lib/utils";

type BarColor = "primary" | "accent" | "amber" | "rose" | "sky";

const fills: Record<BarColor, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  amber: "bg-amber",
  rose: "bg-rose",
  sky: "bg-sky",
};

export function ProgressBar({
  value,
  color = "primary",
  className,
}: {
  value: number;
  color?: BarColor;
  className?: string;
}) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-2", className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-700 ease-out", fills[color])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Ring({
  value,
  size = 64,
  stroke = 7,
  color = "var(--primary)",
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <span className="absolute text-sm font-semibold">{label ?? `${value}%`}</span>
    </div>
  );
}
