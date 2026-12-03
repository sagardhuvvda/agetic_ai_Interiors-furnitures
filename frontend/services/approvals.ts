import { apiRequest, isMockMode } from "./api";
import { SAMPLE_APPROVALS } from "@/mocks/data";
import { ApprovalItem } from "@/types";

export async function listApprovals(): Promise<ApprovalItem[]> {
  // API INTEGRATION POINT: GET /api/v1/approvals
  if (isMockMode()) {
    return SAMPLE_APPROVALS;
  }
  return apiRequest<ApprovalItem[]>("/api/v1/approvals");
}

export async function submitApprovalDecision(payload: {
  approvalId: string;
  decision: "approve" | "reject" | "request_changes";
  comment?: string;
}): Promise<ApprovalItem> {
  // API INTEGRATION POINT: POST /api/v1/approvals/{approvalId}/decision
  if (isMockMode()) {
    const existing = SAMPLE_APPROVALS.find((a) => a.id === payload.approvalId) ?? SAMPLE_APPROVALS[0];
    const nextStatus =
      payload.decision === "approve"
        ? "approved"
        : payload.decision === "reject"
          ? "rejected"
          : "changes_requested";
    return {
      ...existing,
      status: nextStatus,
      auditTrail: [
        ...existing.auditTrail,
        {
          id: `aud-${Date.now()}`,
          action: `UI Preview: Marked as ${nextStatus.replace("_", " ")}`,
          actor: "Owner (UI Preview)",
          timestamp: new Date().toISOString(),
          note: payload.comment,
        },
      ],
    };
  }
  return apiRequest<ApprovalItem>(
    `/api/v1/approvals/${payload.approvalId}/decision`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}
