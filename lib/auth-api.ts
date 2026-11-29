
import type { ApiResponse, AuthResponse, CurrentCustomerResponse } from "@/types/auth";

import { notifyUnauthorized } from "./auth-events";
import {
  getCsrfToken,
  clearCsrfToken,
} from "./csrf-client";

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

interface ApiRequestOptions extends RequestInit {
  notifyOnUnauthorized?: boolean;
}

async function apiRequest<T>(
    endpoint: string,
    options: ApiRequestOptions = {}
): Promise<T> {

   const {
    notifyOnUnauthorized = true,
    ...fetchOptions
  } = options;

  const method = (
  fetchOptions.method ?? "GET"
).toUpperCase();

const requiresCsrf =
  !["GET", "HEAD", "OPTIONS"].includes(method) &&
  endpoint !== "/auth/request-otp" &&
  endpoint !== "/auth/verify-otp";

const headers = new Headers(fetchOptions.headers);

headers.set("Content-Type", "application/json");

if (requiresCsrf) {
  headers.set("X-CSRF-Token", await getCsrfToken());
}

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`, {
        ...fetchOptions,
        credentials: "include",
        cache: "no-store",
        headers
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

     if (
      response.status === 401 &&
      notifyOnUnauthorized
    ) {
      notifyUnauthorized();
    }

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
      notifyOnUnauthorized: false
    }
  );
}

export function getCurrentCustomer():
  Promise<CurrentCustomerResponse> {
  return apiRequest<CurrentCustomerResponse>(
    "/auth/me",
    {
      notifyOnUnauthorized: false
    }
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
