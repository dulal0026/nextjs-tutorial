"use client";

import Link from "next/link";

import ProductTable from "@/components/admin/products/ProductTable";

import { useAdminProducts } from "@/context/AdminProductContext";

export default function AdminProductsPage() {
  const { products } = useAdminProducts();

  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.isActive
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.stock === 0
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Products
          </h1>

          <p className="mt-1 text-gray-600">
            Manage your Tree Shop products.
          </p>
        </div>

        <Link
          href="/admin/products/create"
          className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          + Add Product
        </Link>

      </div>

      {/* Product Summary */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Total Products
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {totalProducts}
          </h2>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Active Products
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {activeProducts}
          </h2>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Out of Stock
          </p>

          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {outOfStockProducts}
          </h2>
        </div>

      </div>

      <ProductTable products={products} />

    </div>
  );
}