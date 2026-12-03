"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageSquareWarning, XCircle } from "lucide-react";
import { AdminGuard } from "@/components/AdminGuard";
import { AdminNav } from "@/components/AdminNav";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ApprovalCard } from "@/components/DomainCards";
import { FormField, Select, Textarea } from "@/components/FormControls";
import { ConfirmDialog, Toast } from "@/components/Overlay";
import { Skeleton } from "@/components/Skeleton";
import { StatusChip } from "@/components/StatusChip";
import { formatDate } from "@/lib/utils";
import { listApprovals, submitApprovalDecision } from "@/services/approvals";
import { ApprovalItem, ApprovalType } from "@/types";

const APPROVAL_TYPES: ("All" | ApprovalType)[] = [
  "All",
  "Quotation",
  "Discount",
  "Order",
  "Invoice",
  "Site visit/appointment",
  "Delivery/installation date",
  "Offer publication",
  "Purchase",
];

/** Owner Approval interface with queue, detail pane, required-reason dialogs, and audit trail. */
export default function OwnerApprovalsPage() {
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"All" | ApprovalType>("All");
  const [loading, setLoading] = useState(true);

  const [dialogAction, setDialogAction] = useState<
    "approve" | "reject" | "request_changes" | null
  >(null);
  const [comment, setComment] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    listApprovals()
      .then((res) => {
        setItems(res);
        if (res.length > 0) setSelectedId(res[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter(
    (item) => typeFilter === "All" || item.type === typeFilter
  );
  const active = filtered.find((i) => i.id === selectedId) ?? filtered[0];

  const handleConfirmDecision = async () => {
    if (!active || !dialogAction) return;
    const updated = await submitApprovalDecision({
      approvalId: active.id,
      decision: dialogAction,
      comment: comment.trim() || undefined,
    });
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    setDialogAction(null);
    setComment("");
    setToast(
      `UI preview: ${active.referenceId} marked as ${updated.status.replace(
        "_",
        " "
      )}.`
    );
  };

  const requiresComment =
    dialogAction === "reject" || dialogAction === "request_changes";

  return (
    <AdminGuard>
      <AppShell pageTitle="Owner Approvals" isAdmin>
      <AdminNav activeTab="approvals" />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
              Owner Approval Queue (Sample)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Mandatory human-in-the-loop gate. No quotation, discount, order,
              invoice, site visit, or offer is finalised without owner sign-off.
            </p>
          </div>
          <Select
            aria-label="Filter approvals by type"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "All" | ApprovalType)
            }
            className="w-56"
          >
            {APPROVAL_TYPES.map((t) => (
              <option key={t} value={t}>
                Type: {t}
              </option>
            ))}
          </Select>
        </div>

        {loading ? (
          <Skeleton className="h-72" />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              {filtered.map((item) => (
                <ApprovalCard
                  key={item.id}
                  item={item}
                  selected={active?.id === item.id}
                  onSelect={() => setSelectedId(item.id)}
                />
              ))}
            </div>

            {active && (
              <Card className="space-y-5 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <span className="text-xs font-semibold text-[var(--violet)]">
                      {active.type} • {active.referenceId}
                    </span>
                    <h3 className="mt-1 font-serif-heading text-xl font-semibold text-[var(--text)]">
                      {active.projectTitle}
                    </h3>
                  </div>
                  <StatusChip status={active.status} />
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[var(--muted)]">Customer</p>
                    <p className="font-semibold text-[var(--text)]">
                      {active.customerName}
                    </p>
                    <p className="text-[var(--muted)]">{active.customerPhone}</p>
                    <p className="text-[var(--muted)]">{active.customerEmail}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">Proposed Amount</p>
                    <p className="font-semibold text-[var(--text)]">
                      {active.proposedAmountLabel}
                    </p>
                    {active.discountLabel && (
                      <p className="mt-1 text-[var(--muted)]">
                        Discount: {active.discountLabel}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <h4 className="font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Requirement Summary
                  </h4>
                  <p className="text-sm text-[var(--text)]">
                    {active.requirementSummary}
                  </p>
                  <h4 className="pt-2 font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Draft Summary
                  </h4>
                  <p className="text-sm text-[var(--muted)]">
                    {active.quotationDraftSummary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 border-t border-[var(--border)] pt-4">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setComment("");
                      setDialogAction("approve");
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Approve
                  </Button>
                  <Button
                    variant="accent"
                    onClick={() => {
                      setComment("");
                      setDialogAction("request_changes");
                    }}
                  >
                    <MessageSquareWarning
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                    Request changes
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setComment("");
                      setDialogAction("reject");
                    }}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Reject
                  </Button>
                </div>

                <div className="space-y-2 border-t border-[var(--border)] pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Audit Trail
                  </h4>
                  <ul className="space-y-2 text-xs">
                    {active.auditTrail.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 p-2.5"
                      >
                        <div className="flex justify-between gap-2 font-medium text-[var(--text)]">
                          <span>{entry.action}</span>
                          <span className="text-[var(--muted)]">
                            {formatDate(entry.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--muted)]">
                          By {entry.actor}
                          {entry.note ? ` — "${entry.note}"` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(dialogAction)}
        onClose={() => setDialogAction(null)}
        onConfirm={handleConfirmDecision}
        title={
          dialogAction === "approve"
            ? "Confirm Approval"
            : dialogAction === "reject"
              ? "Confirm Rejection"
              : "Request Changes"
        }
        description={
          dialogAction === "approve"
            ? `Approving ${active?.referenceId} will mark it approved and, once the backend is connected, resume the paused LangGraph workflow to dispatch the approved action.`
            : dialogAction === "reject"
              ? `Rejecting ${active?.referenceId} will halt this request and notify the team. Please provide a reason below.`
              : `Requesting changes on ${active?.referenceId} will return it to the agent with your instructions.`
        }
        confirmLabel={
          dialogAction === "approve"
            ? "Yes, Approve"
            : dialogAction === "reject"
              ? "Yes, Reject"
              : "Send Change Request"
        }
        confirmVariant={
          dialogAction === "approve"
            ? "primary"
            : dialogAction === "reject"
              ? "danger"
              : "accent"
        }
        confirmDisabled={requiresComment && !comment.trim()}
      >
        <FormField
          label={
            dialogAction === "reject"
              ? "Reason for rejection"
              : dialogAction === "request_changes"
                ? "Requested changes"
                : "Optional note"
          }
          htmlFor="approval-comment"
          required={requiresComment}
        >
          <Textarea
            id="approval-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              requiresComment
                ? "Please explain what needs to be changed or why it is rejected..."
                : "Optional internal note..."
            }
          />
        </FormField>
      </ConfirmDialog>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </AppShell>
    </AdminGuard>
  );
}
