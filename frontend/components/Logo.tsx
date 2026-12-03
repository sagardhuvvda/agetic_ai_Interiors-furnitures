"use client";

import React from "react";
import { Armchair } from "lucide-react";
import { cn } from "@/lib/utils";

/** Brand logo mark and title for Interiors And Furniture. */
export function Logo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--violet)] text-white shadow-sm">
        <Armchair className="h-5 w-5" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="font-serif-heading text-base font-semibold tracking-tight text-[var(--text)]">
            Interiors &amp; Furniture
          </span>
          <span className="text-[11px] font-medium text-[var(--muted)]">
            AI Design Studio
          </span>
        </div>
      )}
    </div>
  );
}
