"use client";

import { useState, type FormEvent } from "react";

import type {
  CreateProductInput,
} from "@/types/admin-product";

interface ProductFormProps {
  onSubmit: (input: CreateProductInput) => void;
  onCancel: () => void;
}

const categories = [
  "Fruit",
  "Flower",
  "Indoor",
  "Outdoor",
  "Medicinal",
];

const inputClassName =
  "w-full rounded-lg border border-gray-300 " +
  "px-3 py-2 text-gray-900 outline-none " +
  "focus:border-green-600";

export default function ProductForm({
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [error, setError] = useState("");

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (
      price.trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      setError("Price must be greater than zero.");
      return;
    }

    if (
      stock.trim() === "" ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      setError("Stock must be a non-negative integer.");
      return;
    }

    const input: CreateProductInput = {
      name: name.trim(),
      category,
      description: description.trim(),
      price: numericPrice,
      stock: numericStock,
      isActive,
    };

    onSubmit(input);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-lg border border-gray-200 bg-white p-6"
    >

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Product Name */}

      <div>
        <label
          htmlFor="name"
          className="mb-2 block font-medium text-gray-700"
        >
          Product Name *
        </label>

        <input
          id="name"
          type="text"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="Enter product name"
          className={inputClassName}
          required
        />
      </div>

      {/* Category */}

      <div>
        <label
          htmlFor="category"
          className="mb-2 block font-medium text-gray-700"
        >
          Category *
        </label>

        <select
          id="category"
          value={category}
          onChange={(event) =>
            setCategory(event.target.value)
          }
          className={inputClassName}
          required
        >
          <option value="">
            Select category
          </option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Description */}

      <div>
        <label
          htmlFor="description"
          className="mb-2 block font-medium text-gray-700"
        >
          Description
        </label>

        <textarea
          id="description"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          placeholder="Enter product description"
          rows={4}
          className={inputClassName}
        />
      </div>

      {/* Price and Stock */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        <div>
          <label
            htmlFor="price"
            className="mb-2 block font-medium text-gray-700"
          >
            Price (৳) *
          </label>

          <input
            id="price"
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(event) =>
              setPrice(event.target.value)
            }
            placeholder="0.00"
            className={inputClassName}
            required
          />
        </div>

        <div>
          <label
            htmlFor="stock"
            className="mb-2 block font-medium text-gray-700"
          >
            Stock *
          </label>

          <input
            id="stock"
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) =>
              setStock(event.target.value)
            }
            placeholder="0"
            className={inputClassName}
            required
          />
        </div>

      </div>

      {/* Active Status */}

      <div className="flex items-center gap-2">
        <input
          id="isActive"
          type="checkbox"
          checked={isActive}
          onChange={(event) =>
            setIsActive(event.target.checked)
          }
          className="h-4 w-4 accent-green-600"
        />

        <label
          htmlFor="isActive"
          className="text-gray-700"
        >
          Active Product
        </label>
      </div>

      {/* Form Actions */}

      <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">

        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          Create Product
        </button>

      </div>

    </form>
  );
}