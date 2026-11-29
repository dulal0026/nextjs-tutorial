
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";

function AccountContent() {
  const router = useRouter();

  const { customer, logout } = useAuth();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [error, setError] = useState("");

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setError("");

    try {
      await logout();
      router.replace("/login");
    } catch {
      setError("Unable to log out. Please try again.");
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        My Account
      </h1>

      <div className="rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">
          Customer Information
        </h2>

        <div className="space-y-3">
          <p>
            <strong>Customer ID:</strong>{" "}
            {customer?.id}
          </p>

          <p>
            <strong>Mobile Number:</strong>{" "}
            {customer?.mobileNumber}
          </p>

          <p>
            <strong>Account Status:</strong>{" "}
            Authenticated
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="mt-6 rounded-lg bg-red-600 px-5 py-3 font-medium text-white disabled:opacity-50"
        >
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <AuthGuard>
      <AccountContent />
    </AuthGuard>
  );
}
