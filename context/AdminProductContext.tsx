"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type {
  AdminProduct,
  CreateProductInput,
} from "@/types/admin-product";

import { adminProducts } from "@/data/admin-products";

interface AdminProductContextType {
  products: AdminProduct[];
  addProduct: (input: CreateProductInput) => void;
}

const AdminProductContext =
  createContext<AdminProductContextType | undefined>(
    undefined
  );

export function AdminProductProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [products, setProducts] =
    useState<AdminProduct[]>(adminProducts);

  function addProduct(input: CreateProductInput) {
    setProducts((previousProducts) => {
      const nextId =
        Math.max(
          0,
          ...previousProducts.map((product) => product.id)
        ) + 1;

      const newProduct: AdminProduct = {
        ...input,
        id: nextId,
      };

      return [...previousProducts, newProduct];
    });
  }

  return (
    <AdminProductContext.Provider
      value={{
        products,
        addProduct,
      }}
    >
      {children}
    </AdminProductContext.Provider>
  );
}

export function useAdminProducts() {
  const context = useContext(AdminProductContext);

  if (context === undefined) {
    throw new Error(
      "useAdminProducts must be used within AdminProductProvider"
    );
  }

  return context;
}