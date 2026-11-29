"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"

import { requestOtp } from "@/lib/auth-api"


export default function LoginPage() {
    const router = useRouter()

    const [mobileNumber, setMobileNumber] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState("")

    const isValidMobile = /^01[3-9]\d{8}$/.test(
        mobileNumber
    )

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()

        if (!isValidMobile || isSubmitting) {
            return
        }
        setError("")
        setIsSubmitting(true)

        try {
            await requestOtp(mobileNumber)
            router.push(
                `/verify-otp?mobile=${encodeURIComponent(
                    mobileNumber
                )}`
            )
        } catch (error) {
            setError(
                error instanceof Error
                ? error.message
                : "Unable to request otp"
            )
        } finally {
            setIsSubmitting(false)
        }

    }

    return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
            <div className="rounded-xl border border-gray-200 p-6 shadow-sm">
                <h1 className="mb-2 text-2xl font-bold">
                    Shop Login
                </h1>
                <p className="mb-6 text-sm text-gray-600">
                    Enter your mobile number to receive a verification code.
                </p>

                <form onSubmit={handleSubmit}>
                    <label
                    htmlFor="mobileNumber"
                    className="mb-2 block text-sm font-medium">
                        Mobile Number
                    </label>

                    <input
                    id="mobileNumber"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={11}
                    value={mobileNumber}
                    onChange={(event) => {
                        setMobileNumber(event.target.value)
                    }}
                    placeholder="01710025845"
                    className="w-full rounded-lg border p-3 text-gray-900">
                    </input>
                    {
                        error && (
                            <p
                            role="alert"
                            className="mt-3 text-sm text-red-600">
                                {error}
                            </p>
                        )
                    }
                    <button
                    type="submit"
                    disabled={!isValidMobile || isSubmitting}
                    className="mt-5 w-full rounded-lg bg-green-700 p-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
                        {
                            isSubmitting
                            ? "Sending..."
                            : "Continue with OTP"
                        }
                    </button>
                </form>
            </div>
        </main>
    )
}
