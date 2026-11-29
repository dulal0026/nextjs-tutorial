
let csrfToken: string | null = null;
let pendingRequest: Promise<string> | null = null;

export function clearCsrfToken(): void {
  csrfToken = null;
  pendingRequest = null;
}

export async function getCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = (async () => {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/csrf`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Unable to obtain CSRF token");
    }

    const data: {
      success: boolean;
      csrfToken: string;
    } = await response.json();

    csrfToken = data.csrfToken;

    return csrfToken;
  })();

  try {
    return await pendingRequest;
  } finally {
    pendingRequest = null;
  }
}
