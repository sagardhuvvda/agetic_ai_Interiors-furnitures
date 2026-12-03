import { apiRequest, isMockMode } from "./api";
import { SAMPLE_ENQUIRIES, SAMPLE_SITE_VISITS } from "@/mocks/data";
import { Enquiry, SiteVisitRequest } from "@/types";

export async function listEnquiries(): Promise<Enquiry[]> {
  // API INTEGRATION POINT: GET /api/v1/enquiries
  if (isMockMode()) {
    return SAMPLE_ENQUIRIES;
  }
  return apiRequest<Enquiry[]>("/api/v1/enquiries");
}

export async function submitSiteVisitRequest(
  payload: Omit<SiteVisitRequest, "id" | "status" | "createdAt" | "isSample">
): Promise<SiteVisitRequest> {
  // API INTEGRATION POINT: POST /api/v1/site-visits
  if (isMockMode()) {
    return {
      ...payload,
      id: `SV-PREVIEW-${Date.now().toString().slice(-4)}`,
      status: "pending_confirmation",
      createdAt: new Date().toISOString(),
      isSample: true,
    };
  }
  return apiRequest<SiteVisitRequest>("/api/v1/site-visits", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listSiteVisits(): Promise<SiteVisitRequest[]> {
  // API INTEGRATION POINT: GET /api/v1/site-visits
  if (isMockMode()) {
    return SAMPLE_SITE_VISITS;
  }
  return apiRequest<SiteVisitRequest[]>("/api/v1/site-visits");
}
