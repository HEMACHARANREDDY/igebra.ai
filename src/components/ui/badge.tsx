import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "accent" | "amber" | "rose" | "sky" | "neutral";

const tones: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  amber: "bg-amber-soft text-amber",
  rose: "bg-rose-soft text-rose",
  sky: "bg-sky-soft text-sky",
  neutral: "bg-surface-2 text-muted",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
