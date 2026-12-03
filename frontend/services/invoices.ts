import { apiRequest, isMockMode } from "./api";
import { SAMPLE_INVOICES } from "@/mocks/data";
import { Invoice } from "@/types";

export async function listInvoices(): Promise<Invoice[]> {
  // API INTEGRATION POINT: GET /api/v1/invoices
  if (isMockMode()) {
    return SAMPLE_INVOICES;
  }
  return apiRequest<Invoice[]>("/api/v1/invoices");
}
