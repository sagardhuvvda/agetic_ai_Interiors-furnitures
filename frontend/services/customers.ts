import { apiRequest, isMockMode } from "./api";
import { SAMPLE_CUSTOMERS, SAMPLE_USER } from "@/mocks/data";
import { UserProfile } from "@/types";

export async function getCurrentCustomer(): Promise<UserProfile> {
  // API INTEGRATION POINT: GET /api/v1/customers/me
  if (isMockMode()) {
    return SAMPLE_USER;
  }
  return apiRequest<UserProfile>("/api/v1/customers/me");
}

export async function listCustomers(): Promise<UserProfile[]> {
  // API INTEGRATION POINT: GET /api/v1/customers
  if (isMockMode()) {
    return SAMPLE_CUSTOMERS;
  }
  return apiRequest<UserProfile[]>("/api/v1/customers");
}

export async function updateCustomerPreferences(
  payload: Partial<Pick<UserProfile, "name" | "phone" | "location" | "marketingConsent" | "emailNotifications">>
): Promise<UserProfile> {
  // API INTEGRATION POINT: PATCH /api/v1/customers/me
  if (isMockMode()) {
    return { ...SAMPLE_USER, ...payload };
  }
  return apiRequest<UserProfile>("/api/v1/customers/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
