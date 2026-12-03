"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FolderKanban,
  Receipt,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminGuard } from "@/components/AdminGuard";
import { AdminNav } from "@/components/AdminNav";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card, KpiCard } from "@/components/Card";
import { DataTable, FilterBar, Pagination } from "@/components/DataTable";
import { FileUpload, Select } from "@/components/FormControls";
import { ConfirmDialog, Modal, Toast } from "@/components/Overlay";
import { Skeleton } from "@/components/Skeleton";
import { StatusChip } from "@/components/StatusChip";
import { formatDate } from "@/lib/utils";
import {
  PLACEHOLDER_BUSINESS_INFO,
  SAMPLE_CONVERSATIONS,
  SAMPLE_ENQUIRIES,
  SAMPLE_INVOICES,
  SAMPLE_PROJECTS,
  SAMPLE_QUOTATIONS,
} from "@/mocks/data";
import {
  approveOrderAndNotify,
  getAdminStats,
  listActivityLogs,
  listFollowUps,
  listIntegrationStatuses,
  listOffers,
  listOrders,
  markOrderPaidAndSendInvoice,
} from "@/services/admin";
import { listCustomers } from "@/services/customers";
import { listSiteVisits } from "@/services/enquiries";
import {
  ActivityLog,
  AdminDashboardStats,
  FollowUpTask,
  IntegrationStatusItem,
  OfferCampaign,
  OrderRecord,
  OrderSource,
  SiteVisitRequest,
  UserProfile,
} from "@/types";

function AdminDashboardInner() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "dashboard";

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [offers, setOffers] = useState<OfferCampaign[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpTask[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationStatusItem[]>(
    []
  );
  const [siteVisits, setSiteVisits] = useState<SiteVisitRequest[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderSourceFilter, setOrderSourceFilter] = useState<
    "All" | OrderSource
  >("All");
  const [orderAction, setOrderAction] = useState<{
    order: OrderRecord;
    type: "approve" | "invoice";
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<UserProfile | null>(
    null
  );

  useEffect(() => {
    Promise.all([
      getAdminStats(),
      listCustomers(),
      listOffers(),
      listFollowUps(),
      listActivityLogs(),
      listIntegrationStatuses(),
      listSiteVisits(),
      listOrders(),
    ]).then(([st, cust, off, fu, act, intg, sv, ord]) => {
      setStats(st);
      setCustomers(cust);
      setOffers(off);
      setFollowUps(fu);
      setActivities(act);
      setIntegrations(intg);
      setSiteVisits(sv);
      setOrders(ord);
    });
  }, []);

  const handleConfirmOrderAction = async () => {
    if (!orderAction) return;
    if (orderAction.type === "approve") {
      const updated = await approveOrderAndNotify(orderAction.order.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      setToast(
        `UI preview: ${updated.id} approved and approval email queued for ${updated.customerEmail}.`
      );
    } else {
      const updated = await markOrderPaidAndSendInvoice(orderAction.order.id);
      setOrders((prev) =>
        prev.map((o) => (o.id === updated.id ? updated : o))
      );
      setToast(
        `UI preview: Payment recorded for ${updated.id} and PDF invoice email queued for ${updated.customerEmail}.`
      );
    }
    setOrderAction(null);
  };

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const pagedCustomers = filteredCustomers.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <AppShell pageTitle="Admin Dashboard" isAdmin>
      <AdminNav activeTab={activeTab} />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {!stats ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                      Business Overview (Sample Data)
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      All figures and records below are sample preview data.
                    </p>
                  </div>
                  <Link
                    href="/admin/approvals"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-white shadow-sm hover:opacity-90"
                  >
                    <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                    Review Pending Approvals ({stats.pendingOwnerApprovals})
                  </Link>
                </div>

                {/* 8 KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <KpiCard
                    label="Total enquiries"
                    value={stats.totalEnquiries}
                    hint="Sample total"
                    icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="New leads"
                    value={stats.newLeads}
                    hint="Last 7 days (Sample)"
                    icon={<Users className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Pending quotations"
                    value={stats.pendingQuotations}
                    hint="Drafts awaiting review"
                    icon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Approved quotations"
                    value={stats.approvedQuotations}
                    hint="Owner signed off"
                    icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Active projects"
                    value={stats.activeProjects}
                    hint="In execution / installation"
                    icon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Completed projects"
                    value={stats.completedProjects}
                    hint="Handed over (Sample)"
                    icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Pending owner approvals"
                    value={stats.pendingOwnerApprovals}
                    hint="Requires owner decision"
                    highlight
                    icon={<ClipboardCheck className="h-4 w-4" aria-hidden="true" />}
                  />
                  <KpiCard
                    label="Invoices sent"
                    value={stats.invoicesSent}
                    hint="Approved & dispatched"
                    icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
                  />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Enquiries Over Time (Sample)
                    </h3>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.enquiriesOverTime}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--border)"
                          />
                          <XAxis
                            dataKey="label"
                            stroke="var(--muted)"
                            fontSize={12}
                          />
                          <YAxis stroke="var(--muted)" fontSize={12} />
                          <RechartsTooltip />
                          <Line
                            type="monotone"
                            dataKey="count"
                            stroke="var(--primary)"
                            strokeWidth={2.5}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Enquiries by Service (Sample)
                    </h3>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.enquiriesByService}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--border)"
                          />
                          <XAxis
                            dataKey="service"
                            stroke="var(--muted)"
                            fontSize={11}
                          />
                          <YAxis stroke="var(--muted)" fontSize={12} />
                          <RechartsTooltip />
                          <Bar
                            dataKey="count"
                            fill="var(--violet)"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>

                {/* 4 Operational Panels */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Recent Customer Conversations (Sample)
                    </h3>
                    <div className="space-y-2.5">
                      {SAMPLE_CONVERSATIONS.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[var(--text)]">
                              {c.title}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {c.messages.length} messages •{" "}
                              {formatDate(c.updatedAt)}
                            </p>
                          </div>
                          <Link
                            href={`/?chat=${c.id}`}
                            className="shrink-0 font-medium text-[var(--primary)] hover:underline"
                          >
                            View
                          </Link>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Recent Activities (Sample)
                    </h3>
                    <div className="space-y-2.5">
                      {activities.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-3 text-xs"
                        >
                          <Activity
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {a.event}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {a.actor} • {formatDate(a.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Follow-up Tasks (Sample)
                    </h3>
                    <div className="space-y-2.5">
                      {followUps.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {f.subject}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {f.customerName} • Due {f.dueDate}
                            </p>
                          </div>
                          <StatusChip status={f.status} />
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="space-y-3">
                    <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                      Offers &amp; Campaigns (Sample)
                    </h3>
                    <div className="space-y-2.5">
                      {offers.map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3 text-xs"
                        >
                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {o.title}
                            </p>
                            <p className="text-[11px] text-[var(--muted)]">
                              {o.targetAudience} • {o.validNote}
                            </p>
                          </div>
                          <StatusChip status={o.status} />
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                {/* Integrations Status */}
                <Card className="space-y-3">
                  <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
                    Integrations Status
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {integrations.map((intg) => (
                      <div
                        key={intg.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-3.5 text-xs"
                      >
                        <p className="font-semibold text-[var(--text)]">
                          {intg.name}
                        </p>
                        <p className="mt-1 text-[var(--muted)]">
                          {intg.description}
                        </p>
                        <div className="mt-2.5">
                          <StatusChip
                            status={intg.connected ? "approved" : "draft"}
                            customLabel={intg.statusLabel}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}

            {activeTab === "orders" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                      Orders — Website &amp; Telegram Bot (Sample)
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      Approve orders to send customer confirmation emails, and
                      send the PDF invoice once payment is received.
                    </p>
                  </div>
                  <Select
                    aria-label="Filter orders by channel"
                    value={orderSourceFilter}
                    onChange={(e) =>
                      setOrderSourceFilter(
                        e.target.value as "All" | OrderSource
                      )
                    }
                    className="w-48"
                  >
                    <option value="All">All Channels</option>
                    <option value="Website">Website Orders</option>
                    <option value="Telegram">Telegram Bot Orders</option>
                  </Select>
                </div>

                <DataTable
                  columns={[
                    { key: "id", header: "Order ID", render: (o) => o.id },
                    {
                      key: "source",
                      header: "Channel",
                      render: (o) => (
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            o.source === "Telegram"
                              ? "border-[var(--sky)]/35 bg-[var(--sky)]/12 text-[var(--sky)]"
                              : "border-[var(--primary)]/35 bg-[var(--primary)]/12 text-[var(--primary)]"
                          }`}
                        >
                          {o.source}
                        </span>
                      ),
                    },
                    {
                      key: "cust",
                      header: "Customer",
                      render: (o) => (
                        <div>
                          <p className="font-medium">{o.customerName}</p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {o.customerEmail}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: "items",
                      header: "Order Items",
                      render: (o) => o.itemSummary,
                    },
                    {
                      key: "approval",
                      header: "Approval & Email",
                      render: (o) => (
                        <div className="space-y-1">
                          <StatusChip status={o.approvalStatus} />
                          <p className="text-[11px] text-[var(--muted)]">
                            Email: {o.approvalEmailStatus}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: "payment",
                      header: "Payment & Invoice",
                      render: (o) => (
                        <div className="space-y-1">
                          <StatusChip status={o.paymentStatus} />
                          <p className="text-[11px] text-[var(--muted)]">
                            Invoice: {o.invoiceEmailStatus}
                          </p>
                        </div>
                      ),
                    },
                    {
                      key: "actions",
                      header: "Actions",
                      render: (o) => (
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={o.approvalStatus === "approved"}
                            onClick={() =>
                              setOrderAction({ order: o, type: "approve" })
                            }
                          >
                            {o.approvalStatus === "approved"
                              ? "Approved"
                              : "Approve & Email"}
                          </Button>
                          <Button
                            size="sm"
                            variant="accent"
                            disabled={
                              o.approvalStatus !== "approved" ||
                              o.paymentStatus === "paid"
                            }
                            onClick={() =>
                              setOrderAction({ order: o, type: "invoice" })
                            }
                          >
                            {o.paymentStatus === "paid"
                              ? "Invoice Sent"
                              : "Mark Paid & Send Invoice"}
                          </Button>
                        </div>
                      ),
                    },
                  ]}
                  rows={orders.filter(
                    (o) =>
                      orderSourceFilter === "All" ||
                      o.source === orderSourceFilter
                  )}
                  rowKey={(o) => o.id}
                />
              </div>
            )}

            {activeTab === "customers" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Customers (Sample)
                </h2>
                <FilterBar
                  searchValue={search}
                  onSearchChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  searchPlaceholder="Search customer name, email, or ID..."
                />
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (c) => c.id },
                    { key: "name", header: "Name", render: (c) => c.name },
                    { key: "email", header: "Email", render: (c) => c.email },
                    {
                      key: "consent",
                      header: "Marketing Consent",
                      render: (c) => (
                        <StatusChip
                          status={c.marketingConsent ? "approved" : "draft"}
                          customLabel={
                            c.marketingConsent ? "Opted in" : "Not opted in"
                          }
                        />
                      ),
                    },
                    {
                      key: "action",
                      header: "Record",
                      render: (c) => (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedCustomer(c)}
                        >
                          Open record
                        </Button>
                      ),
                    },
                  ]}
                  rows={pagedCustomers}
                  rowKey={(c) => c.id}
                />
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}

            {activeTab === "enquiries" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  All Enquiries (Sample)
                </h2>
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (e) => e.id },
                    {
                      key: "cust",
                      header: "Customer",
                      render: (e) => e.customerName,
                    },
                    {
                      key: "srv",
                      header: "Service",
                      render: (e) => e.serviceType,
                    },
                    {
                      key: "sum",
                      header: "Summary",
                      render: (e) => e.summary,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (e) => <StatusChip status={e.status} />,
                    },
                  ]}
                  rows={SAMPLE_ENQUIRIES}
                  rowKey={(e) => e.id}
                />
              </div>
            )}

            {activeTab === "quotations" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  All Quotations (Sample)
                </h2>
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (q) => q.id },
                    {
                      key: "proj",
                      header: "Project",
                      render: (q) => q.projectTitle,
                    },
                    {
                      key: "cust",
                      header: "Customer",
                      render: (q) => q.customerName,
                    },
                    {
                      key: "amt",
                      header: "Amount",
                      render: (q) => q.amountLabel,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (q) => <StatusChip status={q.status} />,
                    },
                  ]}
                  rows={SAMPLE_QUOTATIONS}
                  rowKey={(q) => q.id}
                />
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  All Projects (Sample)
                </h2>
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (p) => p.id },
                    { key: "title", header: "Title", render: (p) => p.title },
                    {
                      key: "stage",
                      header: "Stage",
                      render: (p) => p.currentStage,
                    },
                    {
                      key: "prog",
                      header: "Progress",
                      render: (p) => `${p.progressPercent}%`,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (p) => <StatusChip status={p.status} />,
                    },
                  ]}
                  rows={SAMPLE_PROJECTS}
                  rowKey={(p) => p.id}
                />
              </div>
            )}

            {activeTab === "invoices" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Invoices (Sample)
                </h2>
                <DataTable
                  columns={[
                    {
                      key: "num",
                      header: "Invoice #",
                      render: (i) => i.invoiceNumber,
                    },
                    {
                      key: "cust",
                      header: "Customer",
                      render: (i) => i.customerName,
                    },
                    {
                      key: "amt",
                      header: "Amount",
                      render: (i) => i.amountLabel,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (i) => <StatusChip status={i.status} />,
                    },
                  ]}
                  rows={SAMPLE_INVOICES}
                  rowKey={(i) => i.id}
                />
              </div>
            )}

            {activeTab === "site-visits" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Site Visit Requests (Sample)
                </h2>
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (s) => s.id },
                    { key: "name", header: "Customer", render: (s) => s.name },
                    {
                      key: "loc",
                      header: "Location",
                      render: (s) => s.location,
                    },
                    {
                      key: "dt",
                      header: "Preferred",
                      render: (s) => `${s.preferredDate} ${s.preferredTime}`,
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (s) => <StatusChip status={s.status} />,
                    },
                  ]}
                  rows={siteVisits}
                  rowKey={(s) => s.id}
                />
              </div>
            )}

            {activeTab === "offers" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Offers &amp; Campaigns (Sample)
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {offers.map((o) => (
                    <Card key={o.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[var(--muted)]">
                          {o.id}
                        </span>
                        <StatusChip status={o.status} />
                      </div>
                      <h3 className="font-semibold text-[var(--text)]">
                        {o.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {o.description}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "follow-ups" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Follow-up Tasks (Sample)
                </h2>
                <DataTable
                  columns={[
                    { key: "id", header: "ID", render: (f) => f.id },
                    {
                      key: "cust",
                      header: "Customer",
                      render: (f) => f.customerName,
                    },
                    {
                      key: "subj",
                      header: "Task",
                      render: (f) => f.subject,
                    },
                    { key: "due", header: "Due", render: (f) => f.dueDate },
                    {
                      key: "status",
                      header: "Status",
                      render: (f) => <StatusChip status={f.status} />,
                    },
                  ]}
                  rows={followUps}
                  rowKey={(f) => f.id}
                />
              </div>
            )}

            {activeTab === "conversations" && (
              <div className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Customer Conversations (Sample)
                </h2>
                <div className="space-y-3">
                  {SAMPLE_CONVERSATIONS.map((c) => (
                    <Card
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-[var(--text)]">
                          {c.title}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {c.messages.length} messages •{" "}
                          {formatDate(c.updatedAt)}
                        </p>
                      </div>
                      <Link
                        href={`/?chat=${c.id}`}
                        className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--primary-fg)]"
                      >
                        Open conversation
                      </Link>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "knowledge" && (
              <Card className="space-y-4">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Knowledge Base (RAG Placeholder)
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Upload approved product catalogues, service descriptions,
                  policies, and FAQs here once ChromaDB is connected in Phase 3.
                </p>
                <FileUpload onFilesSelected={() => {}} />
              </Card>
            )}

            {activeTab === "integrations" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {integrations.map((intg) => (
                  <Card key={intg.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[var(--text)]">
                        {intg.name}
                      </h3>
                      <StatusChip
                        status={intg.connected ? "approved" : "draft"}
                        customLabel={intg.statusLabel}
                      />
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      {intg.description}
                    </p>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === "settings" && (
              <Card className="space-y-3">
                <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
                  Business &amp; Invoice Settings (Placeholders)
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  These fields are owner-configurable in Phase 9. No values are
                  invented.
                </p>
                <div className="space-y-2 text-xs">
                  <p>
                    <strong>Address:</strong>{" "}
                    {PLACEHOLDER_BUSINESS_INFO.address}
                  </p>
                  <p>
                    <strong>GST / Tax:</strong> {PLACEHOLDER_BUSINESS_INFO.gst}
                  </p>
                  <p>
                    <strong>Payment Terms:</strong>{" "}
                    {PLACEHOLDER_BUSINESS_INFO.paymentTerms}
                  </p>
                  <p>
                    <strong>Invoice Numbering:</strong>{" "}
                    {PLACEHOLDER_BUSINESS_INFO.invoiceNumbering}
                  </p>
                </div>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Customer Record Modal */}
      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={`Customer Record: ${selectedCustomer?.name ?? ""}`}
        maxWidthClass="max-w-2xl"
      >
        {selectedCustomer && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/50 p-3 sm:grid-cols-2">
              <p>
                <strong>ID:</strong> {selectedCustomer.id}
              </p>
              <p>
                <strong>Email:</strong> {selectedCustomer.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedCustomer.phone}
              </p>
              <p>
                <strong>Marketing Consent:</strong>{" "}
                {selectedCustomer.marketingConsent ? "Opted in" : "Not opted in"}
              </p>
            </div>
            <p className="text-[var(--muted)]">
              Linked sample projects:{" "}
              {
                SAMPLE_PROJECTS.filter(
                  (p) => p.customerId === selectedCustomer.id
                ).length
              }{" "}
              • Linked sample quotations:{" "}
              {
                SAMPLE_QUOTATIONS.filter(
                  (q) => q.customerId === selectedCustomer.id
                ).length
              }{" "}
              • Linked sample invoices:{" "}
              {
                SAMPLE_INVOICES.filter(
                  (i) => i.customerId === selectedCustomer.id
                ).length
              }
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(orderAction)}
        onClose={() => setOrderAction(null)}
        onConfirm={handleConfirmOrderAction}
        title={
          orderAction?.type === "approve"
            ? "Approve Order & Send Email"
            : "Confirm Payment & Send Invoice"
        }
        description={
          orderAction?.type === "approve"
            ? `Approving order ${orderAction.order.id} (${orderAction.order.source}) will mark it approved and send an order approval email to ${orderAction.order.customerEmail} once Gmail is connected (Phase 9).`
            : `Recording payment for order ${orderAction?.order.id} will mark it Paid and send the owner-approved PDF invoice to ${orderAction?.order.customerEmail} once Gmail is connected (Phase 9).`
        }
        confirmLabel={
          orderAction?.type === "approve"
            ? "Approve & Queue Email"
            : "Mark Paid & Send Invoice"
        }
        confirmVariant={orderAction?.type === "approve" ? "primary" : "accent"}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}

/** Admin Dashboard wrapped in Suspense and AdminGuard. */
export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <Suspense
        fallback={
          <div className="p-8 space-y-4">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <AdminDashboardInner />
      </Suspense>
    </AdminGuard>
  );
}
