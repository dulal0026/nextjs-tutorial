
"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function CartPage() {
  const {
  items,
  subtotal,
  isReady,
  isUpdating,
  cartError,
  recoverCart,
  updateQuantity,
  removeItem,
  clearCart,
} = useCart();

  const { isAuthenticated } = useAuth();

  const [localError, setLocalError] =
    useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const isBusy = isUpdating || isSubmitting;

  async function performAction(
    action: () => Promise<void>
  ) {
    if (isBusy) return;

    setIsSubmitting(true);
    setLocalError(null);

    try {
      await action();
    } catch (error) {
      setLocalError(
        error instanceof Error
          ? error.message
          : "Unable to update cart"
      );
    } finally {
      setIsSubmitting(false);
    }
  }


if (!isReady) {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">
        Shopping Cart
      </h1>

      {cartError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-5"
        >
          <p className="mb-4 text-red-700">
            {cartError}
          </p>

          {isAuthenticated && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => {
                void recoverCart().catch(() => {
                  // CartContext stores the recovery error.
                });
              }}
              className="rounded-lg bg-green-700 px-5 py-2 text-white disabled:opacity-50"
            >
              {isUpdating ? "Retrying..." : "Retry Loading Cart"}
            </button>
          )}
        </div>
      ) : (
        <p>Loading cart...</p>
      )}
    </main>
  );
}


  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Shopping Cart
      </h1>

      {(localError || cartError) && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700"
        >
          {localError || cartError}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <p className="text-gray-600">
            Your cart is empty.
          </p>

          <Link
            href="/shop"
            className="mt-4 inline-block text-green-700 underline"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((item) => (
            <div
              key={item.cartItemId ?? item.productId}
              className="flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-lg font-semibold">
                  {item.name}
                </h2>

                <p className="text-gray-600">
                  ৳{item.price.toFixed(2)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isBusy || item.quantity <= 1}
                  onClick={() =>
                    void performAction(() =>
                      updateQuantity(
                        item.productId,
                        item.quantity - 1
                      )
                    )
                  }
                  className="rounded border px-3 py-1 disabled:opacity-40"
                >
                  −
                </button>

                <span>{item.quantity}</span>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    void performAction(() =>
                      updateQuantity(
                        item.productId,
                        item.quantity + 1
                      )
                    )
                  }
                  className="rounded border px-3 py-1 disabled:opacity-40"
                >
                  +
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() =>
                    void performAction(() =>
                      removeItem(item.productId)
                    )
                  }
                  className="ml-3 text-red-600 disabled:opacity-40"
                >
                  Remove
                </button>
              </div>

              <p className="font-semibold">
                ৳{(item.price * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}

          <div className="rounded-xl bg-gray-100 p-6">
            <div className="flex justify-between text-xl font-bold">
              <span>Subtotal</span>
              <span>৳{subtotal.toFixed(2)}</span>
            </div>

            <p className="mt-2 text-sm text-gray-600">
              Delivery fees will be calculated at checkout.
            </p>

            {!isAuthenticated && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  void performAction(clearCart)
                }
                className="mt-6 rounded-lg border border-red-600 px-5 py-2 text-red-600 disabled:opacity-40"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
