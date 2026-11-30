"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import ProductForm from "@/components/admin/products/ProductForm";

import { useAdminProducts } from "@/context/AdminProductContext";

import type {
  CreateProductInput,
} from "@/types/admin-product";

export default function CreateProductPage() {
  const router = useRouter();

  const { addProduct } = useAdminProducts();

  function handleCreateProduct(
    input: CreateProductInput
  ) {
    addProduct(input);

    router.push("/admin/products");
  }

  function handleCancel() {
    router.push("/admin/products");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      <Link
        href="/admin/products"
        className="text-sm text-green-600 hover:underline"
      >
        ← Back to Products
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Add Product
        </h1>

        <p className="mt-1 text-gray-600">
          Create a new product for Tree Shop.
        </p>
      </div>

      <ProductForm
        onSubmit={handleCreateProduct}
        onCancel={handleCancel}
      />

    </div>
  );
}