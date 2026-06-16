"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Mouse-driven 3D tilt. Establishes perspective + preserve-3d so any child with
 * a `translateZ(...)` transform floats at real depth. Pointer position sets the
 * --rx / --ry CSS vars which cascade to the rotating inner layer.
 */
export function Tilt({
  children,
  className,
  max = 9,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
  }

  function reset() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className="[perspective:1300px]"
      style={{ ["--rx" as string]: "0deg", ["--ry" as string]: "0deg" }}
    >
      <div
        className={cn(
          "[transform:rotateX(var(--rx))_rotateY(var(--ry))] [transform-style:preserve-3d] transition-transform duration-300 ease-out",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
