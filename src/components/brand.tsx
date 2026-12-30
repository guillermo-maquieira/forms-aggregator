import type { CSSProperties } from "react";

import { APP_NAME } from "@/lib/form-types";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("brand-gradient grid size-8 shrink-0 place-items-center rounded-[10px]", className)}
    >
      <svg viewBox="0 0 32 32" className="size-5">
        <path d="M5 15 16 5l11 10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" className="fill-primary-foreground" />
        <rect x="11" y="16" width="10" height="2.6" rx="1.3" className="fill-brand" />
        <rect x="11" y="21" width="6.5" height="2.6" rx="1.3" className="fill-brand" />
      </svg>
    </span>
  );
}

export function Brand() {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="truncate font-display text-lg leading-none tracking-tight sm:text-2xl">{APP_NAME}</span>
    </span>
  );
}

/** Colours everything inside with the department's hue (see the dept-* utilities). */
export function deptStyle(hue: number): CSSProperties {
  return { "--dept-hue": String(hue) } as CSSProperties;
}

export function DemoStrip() {
  return (
    <div className="bg-primary px-4 py-1.5 text-center text-xs text-primary-foreground">
      Demo with sample data — submitting a form never sends or stores anything.
    </div>
  );
}
