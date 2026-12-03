"use client";

import React from "react";
import { cn } from "@/lib/utils";

/** Loading skeleton placeholder block. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-xl bg-[var(--surface-alt)]",
        className
      )}
    />
  );
}
