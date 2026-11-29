"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/router"
import Link from "next/link"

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

        if (!isValidMobile || !isSubmitting) {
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
}