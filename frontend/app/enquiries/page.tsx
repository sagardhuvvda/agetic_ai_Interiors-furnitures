"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { FilterBar } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { Select } from "@/components/FormControls";
import { Skeleton } from "@/components/Skeleton";
import { CategoryChip, StatusChip } from "@/components/StatusChip";
import { Timeline } from "@/components/Stepper";
import { formatDate } from "@/lib/utils";
import { listEnquiries } from "@/services/enquiries";
import { Enquiry } from "@/types";

/** Customer enquiries list with status filters, timeline detail pane, and linked chat link. */
export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    listEnquiries()
      .then((items) => {
        setEnquiries(items);
        if (items.length > 0) setSelectedId(items[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = enquiries.filter((e) => {
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      e.id.toLowerCase().includes(q) ||
      e.summary.toLowerCase().includes(q) ||
      e.serviceType.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const active = filtered.find((e) => e.id === selectedId) ?? filtered[0];

  return (
    <AppShell pageTitle="My Enquiries">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            My Enquiries (Sample)
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Track your interior design and furniture enquiries and view their
            linked conversations.
          </p>
        </div>

        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by enquiry ID or summary..."
        >
          <Select
            aria-label="Filter enquiries by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-44"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In progress</option>
            <option value="pending_approval">Pending approval</option>
            <option value="approved">Approved</option>
          </Select>
        </FilterBar>

        {loading ? (
          <Skeleton className="h-64" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No enquiries found"
            description="Start a conversation with our AI assistant to create a new enquiry."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    active?.id === item.id
                      ? "border-[var(--primary)] bg-[var(--primary)]/8"
                      : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-alt)]/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      {item.id}
                    </span>
                    <StatusChip status={item.status} />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--text)]">
                    {item.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <CategoryChip category={item.serviceType} />
                    <span className="text-[11px] text-[var(--muted)]">
                      Updated {formatDate(item.lastUpdated)}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {active && (
              <Card className="space-y-5 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--muted)]">
                        {active.id}
                      </span>
                      <CategoryChip category={active.serviceType} />
                    </div>
                    <h3 className="mt-1 font-serif-heading text-lg font-semibold text-[var(--text)]">
                      {active.summary}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Created {formatDate(active.createdAt)} • Last updated{" "}
                      {formatDate(active.lastUpdated)}
                    </p>
                  </div>
                  <StatusChip status={active.status} />
                </div>

                <div>
                  <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Enquiry timeline
                  </h4>
                  <Timeline events={active.timeline} />
                </div>

                {active.conversationId && (
                  <div className="border-t border-[var(--border)] pt-4">
                    <Link
                      href={`/?chat=${active.conversationId}`}
                      className="inline-flex h-9 items-center rounded-xl bg-[var(--primary)] px-4 text-xs font-medium text-[var(--primary-fg)] hover:opacity-90"
                    >
                      Open linked conversation →
                    </Link>
                  </div>
                )}
              </Card>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
