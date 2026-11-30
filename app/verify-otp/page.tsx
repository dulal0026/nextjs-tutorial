
"use client";

import {
  Suspense,
  useState,
  type FormEvent,
} from "react";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import { requestOtp } from "@/lib/auth-api";

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mobileNumber = searchParams.get("mobile") ?? "";

  const { verifyLogin } = useAuth();

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const validMobile = /^01[3-9]\d{8}$/.test(
    mobileNumber
  );


async function handleVerify(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  if (!validMobile || !/^\d{6}$/.test(otp)) {
    return;
  }

  if (isSubmitting) return;

  setError("");
  setIsSubmitting(true);

  try {
    // Establish the authenticated session.
    await verifyLogin(mobileNumber, otp);

    // CartProvider handles guest-cart synchronization
    // when authentication state changes.
    router.replace("/account");
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "OTP verification failed"
    );
  } finally {
    setIsSubmitting(false);
  }
}


  async function handleResend() {
    if (!validMobile || isResending) {
      return;
    }

    setError("");
    setMessage("");
    setIsResending(true);

    try {
      await requestOtp(mobileNumber);

      setMessage(
        "If eligible, a verification code has been sent."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to resend OTP"
      );
    } finally {
      setIsResending(false);
    }
  }

  if (!validMobile) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p>Invalid mobile number.</p>
        <Link href="/login" className="text-green-700">
          Return to login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="rounded-xl border border-gray-200 p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">
          Verify OTP
        </h1>

        <p className="mb-6 text-sm text-gray-600">
          Enter the six-digit code sent to{" "}
          <strong>{mobileNumber}</strong>
        </p>

        <form onSubmit={handleVerify}>
          <label
            htmlFor="otp"
            className="mb-2 block text-sm font-medium"
          >
            Verification Code
          </label>

          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(
                event.target.value.replace(/\D/g, "")
              )
            }
            placeholder="000000"
            className="w-full rounded-lg border p-3 text-center text-xl tracking-widest text-gray-900"
          />

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="mt-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={otp.length !== 6 || isSubmitting}
            className="mt-5 w-full rounded-lg bg-green-700 p-3 font-medium text-white disabled:opacity-50"
          >
            {isSubmitting
              ? "Verifying..."
              : "Verify and Login"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={isResending}
          className="mt-4 w-full text-sm text-green-700 disabled:opacity-50"
        >
          {isResending ? "Requesting..." : "Resend OTP"}
        </button>

        <Link
          href="/login"
          className="mt-4 block text-center text-sm text-gray-600"
        >
          Change mobile number
        </Link>
      </div>
    </main>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <VerifyOtpForm />
    </Suspense>
  );
}
