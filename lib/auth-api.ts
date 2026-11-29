
import type { ApiResponse, AuthResponse, CurrentCustomerResponse } from "@/types/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL

if (!API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is missing");
}

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message)
        this.name = "ApiError"
    }
}

async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const response = await fetch(
        `${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        cache: "no-store",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    }
)

const data: unknown = await response.json()

if (!response.ok) {
    const message = typeof data === "object" &&
    data !== null &&
    "message" in data && 
    typeof data.message === "string"
    ? data.message
    : "Something went wrong"
    throw new ApiError(message, response.status)
}

return  data as T
}

export function requestOtp(
    mobileNumber: string
): Promise<ApiResponse> {

    return apiRequest("/auth/request-otp", 
        {
            method: "POST",
            body: JSON.stringify({ mobileNumber })
        })
}

export function verifyOtp(
  mobileNumber: string,
  otp: string
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(
    "/auth/verify-otp",
    {
      method: "POST",
      body: JSON.stringify({ mobileNumber, otp }),
    }
  );
}

export function getCurrentCustomer():
  Promise<CurrentCustomerResponse> {
  return apiRequest<CurrentCustomerResponse>(
    "/auth/me"
  );
}

export function logout(): Promise<ApiResponse> {
  return apiRequest<ApiResponse>(
    "/auth/logout",
    {
      method: "POST",
    }
  );
}
