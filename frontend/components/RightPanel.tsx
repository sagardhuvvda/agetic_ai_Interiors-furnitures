"use client";

import React from "react";
import { PanelRightClose } from "lucide-react";
import { RightPanelContext } from "@/types";
import { StatusChip } from "./StatusChip";
import { IconButton } from "./Button";

function FieldRow({ label, value }: { label: string; value: string }) {
  const isPending = value.trim().toLowerCase() === "pending";
  return (
    <div className="space-y-1 border-b border-[var(--border)]/60 pb-2.5 last:border-b-0">
      <p className="text-[11px] font-medium text-[var(--muted)]">{label}</p>
      {isPending ? (
        <StatusChip status="pending" />
      ) : (
        <p className="text-xs font-medium text-[var(--text)]">{value}</p>
      )}
    </div>
  );
}

/** Optional right-hand project context panel (desktop side pane / mobile bottom sheet). */
export function RightPanel({
  open,
  onClose,
  context,
}: {
  open: boolean;
  onClose: () => void;
  context: RightPanelContext;
}) {
  if (!open) return null;

  const content = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-serif-heading text-base font-semibold text-[var(--text)]">
            Project Context
          </h2>
          <p className="text-[11px] text-[var(--muted)]">
            Sample structured summary
          </p>
        </div>
        <IconButton label="Hide panel" onClick={onClose}>
          <PanelRightClose className="h-4 w-4" aria-hidden="true" />
        </IconButton>
      </div>

      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-3.5">
        <FieldRow label="Customer" value={context.customerName} />
        <FieldRow label="Phone" value={context.customerPhone} />
        <FieldRow label="Email" value={context.customerEmail} />
        <FieldRow label="Selected service" value={context.selectedService} />
        <FieldRow label="Project type" value={context.projectType} />
        <FieldRow
          label="Requirement summary"
          value={context.requirementSummary}
        />
        <FieldRow label="Budget range" value={context.budgetRange} />

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-medium text-[var(--muted)]">
            Project status
          </span>
          <StatusChip status={context.projectStatus} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-[var(--muted)]">
            Quotation status
          </span>
          <StatusChip status={context.quotationStatus} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop right pane */}
      <aside
        aria-label="Project details panel"
        className="hidden w-80 shrink-0 overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-4 xl:block"
      >
        {content}
      </aside>

      {/* Mobile / tablet bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Project details panel"
        className="fixed inset-0 z-40 flex flex-col justify-end bg-black/45 xl:hidden"
      >
        <div className="flex-1" onClick={onClose} />
        <div className="max-h-[75vh] overflow-y-auto rounded-t-2xl border-t border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl">
          {content}
        </div>
      </div>
    </>
  );
}
