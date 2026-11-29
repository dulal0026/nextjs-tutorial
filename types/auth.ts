export interface Customer {
    id: number,
    mobileNumber: string
}

export interface ApiResponse {
    success: boolean
    message: string
}

export interface AuthResponse extends ApiResponse {
    customer: Customer
}

export interface CurrentCustomerResponse {
    success: boolean
    customer: Customer
}