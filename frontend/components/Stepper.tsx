"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { ProjectStageName, TimelineEvent } from "@/types";
import { StatusChip } from "./StatusChip";

const PROJECT_STAGES: ProjectStageName[] = [
  "Enquiry",
  "Site visit",
  "Quotation",
  "Approved",
  "Execution",
  "Installation",
  "Completed",
];

/** Horizontal progress bar for project completion percentage. */
export function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="w-full">
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--violet)] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

/** Seven-stage project stepper showing Enquiry through Completed. */
export function ProjectStepper({
  currentStage,
}: {
  currentStage: ProjectStageName;
}) {
  const activeIdx = PROJECT_STAGES.indexOf(currentStage);

  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {PROJECT_STAGES.map((stage, idx) => {
        const done = idx < activeIdx;
        const active = idx === activeIdx;
        return (
          <li
            key={stage}
            className={cn(
              "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium",
              done &&
                "border-[var(--green)]/30 bg-[var(--green)]/10 text-[var(--green)]",
              active &&
                "border-[var(--primary)] bg-[var(--primary)]/12 text-[var(--primary)]",
              !done &&
                !active &&
                "border-[var(--border)] bg-[var(--surface-alt)]/60 text-[var(--muted)]"
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                done && "bg-[var(--green)] text-white",
                active && "bg-[var(--primary)] text-[var(--primary-fg)]",
                !done && !active && "bg-[var(--border)] text-[var(--muted)]"
              )}
            >
              {done ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
            </span>
            <span className="truncate">{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Vertical activity timeline for enquiries, projects, and approvals. */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="space-y-4 border-l-2 border-[var(--border)] pl-4">
      {events.map((ev) => (
        <li key={ev.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--primary)] ring-4 ring-[var(--surface)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text)]">
              {ev.title}
            </span>
            <StatusChip status={ev.status} />
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">{ev.description}</p>
          <p className="mt-1 text-[11px] text-[var(--muted)]">
            {formatDate(ev.timestamp)}
          </p>
        </li>
      ))}
    </ol>
  );
}
