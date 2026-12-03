import { apiRequest, isMockMode } from "./api";
import {
  SAMPLE_ACTIVITY_LOGS,
  SAMPLE_ADMIN_STATS,
  SAMPLE_FOLLOW_UPS,
  SAMPLE_INTEGRATIONS,
  SAMPLE_OFFERS,
  SAMPLE_ORDERS,
} from "@/mocks/data";
import {
  ActivityLog,
  AdminDashboardStats,
  FollowUpTask,
  IntegrationStatusItem,
  OfferCampaign,
  OrderRecord,
} from "@/types";

export async function getAdminStats(): Promise<AdminDashboardStats> {
  // API INTEGRATION POINT: GET /api/v1/admin/stats
  if (isMockMode()) {
    return SAMPLE_ADMIN_STATS;
  }
  return apiRequest<AdminDashboardStats>("/api/v1/admin/stats");
}

export async function listOffers(): Promise<OfferCampaign[]> {
  // API INTEGRATION POINT: GET /api/v1/offers
  if (isMockMode()) {
    return SAMPLE_OFFERS;
  }
  return apiRequest<OfferCampaign[]>("/api/v1/offers");
}

export async function listFollowUps(): Promise<FollowUpTask[]> {
  // API INTEGRATION POINT: GET /api/v1/admin/follow-ups
  if (isMockMode()) {
    return SAMPLE_FOLLOW_UPS;
  }
  return apiRequest<FollowUpTask[]>("/api/v1/admin/follow-ups");
}

export async function listActivityLogs(): Promise<ActivityLog[]> {
  // API INTEGRATION POINT: GET /api/v1/admin/activity-logs
  if (isMockMode()) {
    return SAMPLE_ACTIVITY_LOGS;
  }
  return apiRequest<ActivityLog[]>("/api/v1/admin/activity-logs");
}

export async function listIntegrationStatuses(): Promise<IntegrationStatusItem[]> {
  // API INTEGRATION POINT: GET /api/v1/admin/integrations
  if (isMockMode()) {
    return SAMPLE_INTEGRATIONS;
  }
  return apiRequest<IntegrationStatusItem[]>("/api/v1/admin/integrations");
}

export async function listOrders(): Promise<OrderRecord[]> {
  // API INTEGRATION POINT: GET /api/v1/admin/orders
  if (isMockMode()) {
    return SAMPLE_ORDERS;
  }
  return apiRequest<OrderRecord[]>("/api/v1/admin/orders");
}

export async function approveOrderAndNotify(orderId: string): Promise<OrderRecord> {
  // API INTEGRATION POINT: POST /api/v1/admin/orders/{orderId}/approve
  if (isMockMode()) {
    const existing = SAMPLE_ORDERS.find((o) => o.id === orderId) ?? SAMPLE_ORDERS[0];
    return {
      ...existing,
      approvalStatus: "approved",
      approvalEmailStatus: "Queued (UI preview)",
    };
  }
  return apiRequest<OrderRecord>(`/api/v1/admin/orders/${orderId}/approve`, {
    method: "POST",
  });
}

export async function markOrderPaidAndSendInvoice(
  orderId: string
): Promise<OrderRecord> {
  // API INTEGRATION POINT: POST /api/v1/admin/orders/{orderId}/mark-paid-invoice
  if (isMockMode()) {
    const existing = SAMPLE_ORDERS.find((o) => o.id === orderId) ?? SAMPLE_ORDERS[0];
    return {
      ...existing,
      paymentStatus: "paid",
      invoiceEmailStatus: "Queued (UI preview)",
    };
  }
  return apiRequest<OrderRecord>(
    `/api/v1/admin/orders/${orderId}/mark-paid-invoice`,
    { method: "POST" }
  );
}
