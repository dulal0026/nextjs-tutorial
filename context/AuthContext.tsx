
"use client"
import { AUTH_UNAUTHORIZED_EVENT } from "@/lib/auth-events";
import { useRouter } from "next/navigation";
import { clearCsrfToken } from "@/lib/csrf-client";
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

    const router = useRouter();

useEffect(() => {
  function handleUnauthorized() {
    setCustomer(null);
    router.replace("/login");
  }

  window.addEventListener(
    AUTH_UNAUTHORIZED_EVENT,
    handleUnauthorized
  );

  return () => {
    window.removeEventListener(
      AUTH_UNAUTHORIZED_EVENT,
      handleUnauthorized
    );
  };
}, [router]);

    const verifyLogin = async (
    mobileNumber: string,
    otp: string
  ) => {
    const response = await verifyOtpApi(
      mobileNumber,
      otp
    );

    clearCsrfToken();

    setCustomer(response.customer);
  };

  const logout = async () => {
    await logoutApi();
        clearCsrfToken();

    setCustomer(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        isLoading,
        isAuthenticated: customer !== null,
        verifyLogin,
        logout,
        refreshCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {

    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider")
    }

    return context
}