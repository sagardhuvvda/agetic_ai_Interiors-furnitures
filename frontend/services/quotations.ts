import { apiRequest, isMockMode } from "./api";
import { SAMPLE_QUOTATIONS } from "@/mocks/data";
import { Quotation } from "@/types";

export async function listQuotations(): Promise<Quotation[]> {
  // API INTEGRATION POINT: GET /api/v1/quotations
  if (isMockMode()) {
    return SAMPLE_QUOTATIONS;
  }
  return apiRequest<Quotation[]>("/api/v1/quotations");
}
