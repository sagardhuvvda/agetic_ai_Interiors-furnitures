"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { StatusChip } from "@/components/StatusChip";
import { Tooltip } from "@/components/Overlay";
import { PLACEHOLDER_BUSINESS_INFO } from "@/mocks/data";
import { listInvoices } from "@/services/invoices";
import { Invoice } from "@/types";

/** Customer invoices page showing placeholder numbering, tax/GST placeholders, and PDF placeholder. */
export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listInvoices()
      .then((items) => {
        setInvoices(items);
        if (items.length > 0) setSelected(items[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell pageTitle="My Invoices">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            Invoices (Sample)
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Invoice numbering, GST/tax rates, and payment terms are
            owner-configurable placeholders.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-60" />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              {invoices.map((inv) => (
                <Card
                  key={inv.id}
                  className={
                    selected?.id === inv.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/8"
                      : ""
                  }
                >
                  <button
                    type="button"
                    onClick={() => setSelected(inv)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--muted)]">
                        {inv.invoiceNumber}
                      </span>
                      <StatusChip status={inv.status} />
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                      {inv.projectTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Issued: {inv.issuedDate} • {inv.amountLabel}
                    </p>
                  </button>
                </Card>
              ))}
            </div>

            {selected && (
              <Card className="space-y-5 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      {selected.invoiceNumber}
                    </span>
                    <h3 className="mt-1 font-serif-heading text-xl font-semibold text-[var(--text)]">
                      {selected.projectTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Issued: {selected.issuedDate} • Due: {selected.dueDate}
                    </p>
                  </div>
                  <StatusChip status={selected.status} />
                </div>

                <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">Company address</span>
                    <span className="text-right font-medium text-[var(--text)]">
                      {PLACEHOLDER_BUSINESS_INFO.address}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">GST / tax</span>
                    <span className="text-right font-medium text-[var(--text)]">
                      {selected.gstPlaceholder}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[var(--muted)]">Payment terms</span>
                    <span className="text-right font-medium text-[var(--text)]">
                      {selected.paymentTermsPlaceholder}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-[var(--border)] pt-2.5 text-sm">
                    <span className="font-semibold text-[var(--text)]">
                      Amount
                    </span>
                    <span className="font-semibold text-[var(--text)]">
                      {selected.amountLabel}
                    </span>
                  </div>
                </div>

                <Tooltip label="PDF invoice generation will be enabled in Phase 9 after owner approval">
                  <Button variant="secondary" size="sm" disabled>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download PDF (Placeholder)
                  </Button>
                </Tooltip>
              </Card>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
