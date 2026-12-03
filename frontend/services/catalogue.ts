import { apiRequest, isMockMode } from "./api";
import { SAMPLE_PRODUCTS, SAMPLE_SERVICES } from "@/mocks/data";
import { ProductItem, ServiceItem } from "@/types";

export async function listServices(): Promise<ServiceItem[]> {
  // API INTEGRATION POINT: GET /api/v1/services
  if (isMockMode()) {
    return SAMPLE_SERVICES;
  }
  return apiRequest<ServiceItem[]>("/api/v1/services");
}

export async function listProducts(): Promise<ProductItem[]> {
  // API INTEGRATION POINT: GET /api/v1/catalogue
  if (isMockMode()) {
    return SAMPLE_PRODUCTS;
  }
  return apiRequest<ProductItem[]>("/api/v1/catalogue");
}
