"use client";

import React from "react";
import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";
import { InlineQuotationPreview } from "@/types";
import { StatusChip } from "../StatusChip";

/** Inline quotation summary card rendered inside a chat message. */
export function QuotationCardInline({
  quotation,
}: {
  quotation: InlineQuotationPreview;
}) {
  return (
    <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSpreadsheet
            className="h-4 w-4 text-[var(--violet)]"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-[var(--text)]">
            {quotation.title}
          </span>
        </div>
        <StatusChip status={quotation.status} />
      </div>
      <p className="mt-1.5 text-xs text-[var(--text)]">
        {quotation.amountLabel}
      </p>
      <p className="mt-1 text-[11px] text-[var(--muted)]">{quotation.note}</p>
      <div className="mt-2.5">
        <Link
          href="/quotations"
          className="text-xs font-medium text-[var(--primary)] hover:underline"
        >
          View in My Quotations →
        </Link>
      </div>
    </div>
  );
}
