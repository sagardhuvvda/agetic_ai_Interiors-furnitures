"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileEdit,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ServiceCategory, StatusKind } from "@/types";

const STATUS_MAP: Record<
  StatusKind,
  { label: string; classes: string; Icon: React.ElementType }
> = {
  new: {
    label: "New",
    classes:
      "bg-[#3B9EFF]/12 text-[#1D74D2] border-[#3B9EFF]/30 dark:text-[#62B4FF]",
    Icon: Sparkles,
  },
  in_progress: {
    label: "In progress",
    classes:
      "bg-[#7C5CFC]/12 text-[#6342E5] border-[#7C5CFC]/30 dark:text-[#9F86FF]",
    Icon: Loader2,
  },
  pending_approval: {
    label: "Pending approval",
    classes:
      "bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/35 dark:text-[#FBBF24]",
    Icon: Clock,
  },
  pending_confirmation: {
    label: "Pending confirmation",
    classes:
      "bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/35 dark:text-[#FBBF24]",
    Icon: Clock,
  },
  pending: {
    label: "Pending",
    classes:
      "bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/35 dark:text-[#FBBF24]",
    Icon: Clock,
  },
  approved: {
    label: "Approved",
    classes:
      "bg-[#16A34A]/12 text-[#15803D] border-[#16A34A]/30 dark:text-[#4ADE80]",
    Icon: CheckCircle2,
  },
  completed: {
    label: "Completed",
    classes:
      "bg-[#16A34A]/12 text-[#15803D] border-[#16A34A]/30 dark:text-[#4ADE80]",
    Icon: CheckCircle2,
  },
  paid: {
    label: "Paid",
    classes:
      "bg-[#16A34A]/12 text-[#15803D] border-[#16A34A]/30 dark:text-[#4ADE80]",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    classes:
      "bg-[#DC2626]/12 text-[#B91C1C] border-[#DC2626]/30 dark:text-[#F87171]",
    Icon: XCircle,
  },
  changes_requested: {
    label: "Changes requested",
    classes:
      "bg-[#E2674A]/14 text-[#C24127] border-[#E2674A]/35 dark:text-[#FF8A6B]",
    Icon: AlertCircle,
  },
  failed: {
    label: "Failed",
    classes:
      "bg-[#DC2626]/12 text-[#B91C1C] border-[#DC2626]/30 dark:text-[#F87171]",
    Icon: XCircle,
  },
  overdue: {
    label: "Overdue",
    classes:
      "bg-[#DC2626]/12 text-[#B91C1C] border-[#DC2626]/30 dark:text-[#F87171]",
    Icon: AlertCircle,
  },
  draft: {
    label: "Draft",
    classes:
      "bg-[var(--surface-alt)] text-[var(--muted)] border-[var(--border)]",
    Icon: FileEdit,
  },
};

/** Status badge pairing colour, icon, and text label for WCAG clarity. */
export function StatusChip({
  status,
  customLabel,
  className,
}: {
  status: StatusKind;
  customLabel?: string;
  className?: string;
}) {
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.draft;
  const Icon = cfg.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        cfg.classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{customLabel || cfg.label}</span>
    </span>
  );
}

const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  "Living Room":
    "bg-[#0E8F83]/12 text-[#0E8F83] border-[#0E8F83]/30 dark:text-[#2DD4BF]",
  Kitchen:
    "bg-[#E2674A]/12 text-[#C84E32] border-[#E2674A]/30 dark:text-[#FF8A6B]",
  Wardrobe:
    "bg-[#7C5CFC]/12 text-[#6444E0] border-[#7C5CFC]/30 dark:text-[#9F86FF]",
  Bedroom:
    "bg-[#E8508A]/12 text-[#C9366F] border-[#E8508A]/30 dark:text-[#FF7AAE]",
  Furniture:
    "bg-[#F2B33D]/18 text-[#9E6B08] border-[#F2B33D]/40 dark:text-[#FBC85A]",
  Commercial:
    "bg-[#3B9EFF]/12 text-[#1E75CF] border-[#3B9EFF]/30 dark:text-[#62B4FF]",
  Residential:
    "bg-[#0E8F83]/12 text-[#0E8F83] border-[#0E8F83]/30 dark:text-[#2DD4BF]",
};

/** Colour-coded category chip for interior and furniture services. */
export function CategoryChip({
  category,
  className,
}: {
  category: ServiceCategory;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Residential,
        className
      )}
    >
      {category}
    </span>
  );
}
