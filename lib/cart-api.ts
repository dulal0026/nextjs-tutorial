
import { getCsrfToken } from "./csrf-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL;

export interface ServerCartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface ServerCart {
  id: number | null;
  customerId: number;
  items: ServerCartItem[];
  totalItems: number;
  totalAmount: number;
}

export interface GuestCartItem {
  productId: number;
  quantity: number;
}

export interface MergeCartRequest {
  mergeId: string;
  items: GuestCartItem[];
}

async function parseResponse<T>(
  response: Response
): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ?? "Cart request failed"
    );
  }

  return data as T;
}

export async function fetchCustomerCart():
  Promise<ServerCart> {
  const response = await fetch(
    `${API_BASE_URL}/cart`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await parseResponse<{
    success: boolean;
    data: ServerCart;
  }>(response);

  return result.data;
}

export async function mergeCustomerCart(
  input: MergeCartRequest
): Promise<{ merged: boolean; replayed: boolean }> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_BASE_URL}/cart/merge`,
    {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify(input),
    }
  );

  const result = await parseResponse<{
    success: boolean;
    data: {
      merged: boolean;
      replayed: boolean;
    };
  }>(response);

  return result.data;
}



export async function addCustomerCartItem(
  productId: number,
  quantity: number = 1
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_BASE_URL}/cart/items`,
    {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        productId,
        quantity,
      }),
    }
  );

  await parseResponse<unknown>(response);
}

export async function updateCustomerCartItem(
  cartItemId: number,
  quantity: number
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_BASE_URL}/cart/items/${cartItemId}`,
    {
      method: "PATCH",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ quantity }),
    }
  );

  await parseResponse<unknown>(response);
}

export async function removeCustomerCartItem(
  cartItemId: number
): Promise<void> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    `${API_BASE_URL}/cart/items/${cartItemId}`,
    {
      method: "DELETE",
      credentials: "include",
      cache: "no-store",
      headers: {
        "X-CSRF-Token": csrfToken,
      },
    }
  );

  await parseResponse<unknown>(response);
}
