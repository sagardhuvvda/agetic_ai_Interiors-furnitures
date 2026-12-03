/** Base API client and mock-mode configuration for the frontend. */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "Request failed");
    throw new ApiError(text || `HTTP ${response.status}`, response.status);
  }

  return (await response.json()) as T;
}
