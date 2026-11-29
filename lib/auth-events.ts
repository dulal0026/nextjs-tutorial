
export const AUTH_UNAUTHORIZED_EVENT =
  "tree-shop:unauthorized";

export function notifyUnauthorized(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(AUTH_UNAUTHORIZED_EVENT)
    );
  }
}
