import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-sm",
        className
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[58%] w-[58%]">
        {/* open book / spark */}
        <path
          d="M12 6.5C10.5 5 8 4.5 5 4.8v11.4c3-.3 5.5.2 7 1.7 1.5-1.5 4-2 7-1.7V4.8c-3-.3-5.5.2-7 1.7Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M12 6.5v11.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <LogoMark className="h-9 w-9" />
      <span className="text-lg">
        Learn<span className="text-primary">Sphere</span>
      </span>
    </Link>
  );
}
