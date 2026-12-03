import { apiRequest, isMockMode } from "./api";

export interface AuthResponse {
  connected: boolean;
  message: string;
}

export async function login(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  // API INTEGRATION POINT: POST /api/v1/auth/login
  if (isMockMode()) {
    return {
      connected: false,
      message: "Authentication is not yet connected. This is a UI preview.",
    };
  }
  return apiRequest<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: {
  name: string;
  email: string;
  password: string;
  marketingConsent: boolean;
}): Promise<AuthResponse> {
  // API INTEGRATION POINT: POST /api/v1/auth/register
  if (isMockMode()) {
    return {
      connected: false,
      message: "Registration is not yet connected. This is a UI preview.",
    };
  }
  return apiRequest<AuthResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
