
"use client"

import { createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode
 } from "react"

import type { Customer } from "@/types/auth";

 import { ApiError,
    getCurrentCustomer,
    logout as logoutApi,
    verifyOtp as verifyOtpApi
  } from "@/lib/auth-api"


  interface AuthContextValue {
    customer: Customer | null
    isLoading: boolean
    isAuthenticated: boolean
    verifyLogin: (
        mobileNumber: string,
        otp: string
    ) => Promise<void>
    logout: () => Promise<void>
    refreshCustomer: () => Promise<void>
  }


const AuthContext = createContext<AuthContextValue | null>(
  null
);

export function AuthProvider({
    children
} : {
    children: ReactNode
}) {

    const [customer, setCustomer] = 
    useState<Customer | null>(null)
    
    const [isLoading, setIsLoading] = useState(true) 

    const refreshCustomer = useCallback(async () => {
        try{
            const response = await getCurrentCustomer()
            setCustomer(response.customer)
        } catch (error) {
            setCustomer(null)
             
            if (!(error instanceof ApiError && error.status === 401)) {
                throw error;
            }   
        }

    }, [])

    useEffect(() => {
        let active = true 
        async function restoreSession() {
            try {
                const response = await getCurrentCustomer()
                if (active) {
                    setCustomer(response.customer)
                }

            } catch {
                if (active) {
                    setCustomer(null)
                }

            } finally {
                if (active) {
                    setIsLoading(false)
                }
            }

        }

        void restoreSession()

        return () => {
            active = false
        }
    }, [])
}

export function useAuth(): AuthContextValue {

    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider")
    }

    return context
}




