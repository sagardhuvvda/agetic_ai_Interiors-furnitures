"use client";

import React from "react";
import { cn } from "@/lib/utils";

/** Surface card container with 12-16px rounded corners and subtle border. */
export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "hover-lift rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xs",
        className
      )}
    >
      {children}
    </div>
  );
}

/** KPI summary card used on the Admin Dashboard. */
export function KpiCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <Card
      className={cn(
        "flex flex-col justify-between gap-2 transition-colors duration-200",
        highlight &&
          "border-[var(--amber)] bg-[var(--amber)]/8 ring-1 ring-[var(--amber)]/30"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-alt)] text-[var(--primary)]">
            {icon}
          </span>
        )}
      </div>
      <div className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
        {value}
      </div>
      {hint && <span className="text-xs text-[var(--muted)]">{hint}</span>}
    </Card>
  );
}
