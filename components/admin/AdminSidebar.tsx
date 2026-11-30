"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface AdminMenuItem {
    name: string,
    href: string
}

const menuItems: AdminMenuItem[] = [
    {
        name: "Dashboard",
        href: "/admin"
    },
    {
        name: "Products",
        href: "/admin/products"
    },
    {
        name: "Categories",
        href: "/admin/categories"
    },
    {
        name: "Customers",
        href: "/admin/customers"
    },
    {
        name: "Orders",
        href: "/admin/orders"
    },
    {
        name: "Inventory",
        href: "/admin/inventory"
    },
]

export default function AdminSidebar() {
    const pathname = usePathname()


    return (
        <aside className="w-64 shrink-0 bg-gray-900 text-white p-5">
            <h1 className="text-2xl font-bold">
                Tree Shop
            </h1>
            <p className="text-sm text-gray-400 mt-1">
                Admin Panel
            </p>
            <nav className="mt-8 space-y-3">
                {
                    menuItems.map((item) => {
                        const isActive = item.href === "/admin"
                        ? pathname === item.href
                        : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`)
                        return (
                            <Link
                            key={item.href}
                            href={item.href}
                            className={`block rounded-lg px-4 py-3 transition-colors ${
                                isActive
                                ? "bg-green-600 text-white"
                                :"text-gray-300 hover:bg-gray-800"
                            }`}>
                            {item.name}
                            </Link>
                        )

                    })
                }
            </nav>
        </aside>
    )
}