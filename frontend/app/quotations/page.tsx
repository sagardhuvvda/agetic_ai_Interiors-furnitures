"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Download, Eye, MessageSquare } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Skeleton } from "@/components/Skeleton";
import { StatusChip } from "@/components/StatusChip";
import { Tooltip } from "@/components/Overlay";
import { formatDate } from "@/lib/utils";
import { listQuotations } from "@/services/quotations";
import { Quotation } from "@/types";

/** Customer quotations page with line items, approval banner, and disabled PDF placeholder. */
export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [selected, setSelected] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listQuotations()
      .then((items) => {
        setQuotations(items);
        if (items.length > 0) setSelected(items[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell pageTitle="My Quotations">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            My Quotations (Sample)
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Review quotation drafts and owner-approved estimates.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-64" />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              {quotations.map((q) => (
                <Card
                  key={q.id}
                  className={`cursor-pointer transition-all ${
                    selected?.id === q.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/8"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(q)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--muted)]">
                        {q.id}
                      </span>
                      <StatusChip status={q.status} />
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                      {q.projectTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Amount: {q.amountLabel}
                    </p>
                    <p className="mt-2 text-[11px] text-[var(--muted)]">
                      Created {formatDate(q.createdAt)}
                    </p>
                  </button>
                </Card>
              ))}
            </div>

            {selected && (
              <Card className="space-y-5 lg:col-span-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-[var(--amber)]/35 bg-[var(--amber)]/12 p-3 text-xs text-[var(--text)]">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--amber)]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Important:</strong> Not final until approved by our
                    team.
                  </span>
                </div>

                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      {selected.id} • Valid until: {selected.validUntil}
                    </span>
                    <h3 className="mt-1 font-serif-heading text-xl font-semibold text-[var(--text)]">
                      {selected.projectTitle}
                    </h3>
                  </div>
                  <StatusChip status={selected.status} />
                </div>

                <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--surface-alt)] text-[var(--muted)]">
                      <tr>
                        <th className="px-3 py-2.5">Item</th>
                        <th className="px-3 py-2.5">Qty</th>
                        <th className="px-3 py-2.5">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {selected.lineItems.map((li) => (
                        <tr key={li.id}>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-[var(--text)]">
                              {li.description}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {li.specification}
                            </p>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {li.quantity} {li.unit}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap font-medium">
                            {li.amountLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-alt)]/60 p-3.5 text-sm">
                  <span className="font-medium text-[var(--muted)]">
                    Total Estimate
                  </span>
                  <span className="font-semibold text-[var(--text)]">
                    {selected.amountLabel}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(selected)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    View
                  </Button>
                  <Tooltip label="PDF download will be enabled after backend Phase 9">
                    <Button variant="secondary" size="sm" disabled>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download PDF (Disabled placeholder)
                    </Button>
                  </Tooltip>
                  <Link
                    href={`/?prompt=${encodeURIComponent(
                      `I have a question about quotation ${selected.id}`
                    )}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-medium text-[var(--primary-fg)] hover:opacity-90"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask a question
                  </Link>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
