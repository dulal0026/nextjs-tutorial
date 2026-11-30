
import type { ReactNode } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminProductProvider } from "@/context/AdminProductContext";

interface AdminLayoutProps {
    children: ReactNode
}

export default function AdminLayout({
children
}: AdminLayoutProps) {
    return (
        <AdminProductProvider>
            <div className="flex min-h-screen bg-gray-100">
            <AdminSidebar/>

            <main className="flex-1 min-w-0 p-6">
                {children}
            </main>
        </div>
        </AdminProductProvider>
    )

}
