
import {
  fetchCustomerCart,
  mergeCustomerCart,
  type GuestCartItem,
  type MergeCartRequest,
  type ServerCart,
} from "./cart-api";

const GUEST_CART_KEY = "tree-shop-cart";
const PENDING_MERGE_KEY = "tree_shop_pending_merge";


interface PendingCartMerge extends MergeCartRequest {
  customerId: number;
}

function readGuestItems(): GuestCartItem[] {
  const raw = localStorage.getItem(GUEST_CART_KEY);

  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid guest cart storage");
  }

  return parsed.map((item: unknown) => {
    if (
      typeof item !== "object" ||
      item === null
    ) {
      throw new Error("Invalid guest cart item");
    }

    const row = item as Record<string, unknown>;

    const productId = row.productId;
    const quantity = row.quantity;

    if (
      typeof productId !== "number" ||
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      throw new Error("Invalid guest cart product or quantity");
    }

    return {
      productId,
      quantity,
    };
  });
}


function getPendingMerge(): PendingCartMerge | null {
  const raw = localStorage.getItem(PENDING_MERGE_KEY);

  if (!raw) return null;

  const parsed: unknown = JSON.parse(raw);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("mergeId" in parsed) ||
    !("items" in parsed) ||
    typeof parsed.mergeId !== "string" ||
    !Array.isArray(parsed.items) ||
    !("customerId" in parsed) ||
typeof parsed.customerId !== "number" ||
!Number.isSafeInteger(parsed.customerId) ||
parsed.customerId <= 0
  ) {
    throw new Error("Invalid pending merge");
  }

  return parsed as PendingCartMerge;
}


export async function synchronizeCartAfterLogin(
  customerId: number
): Promise<ServerCart> {
  if (!Number.isSafeInteger(customerId) || customerId <= 0) {
    throw new Error("Invalid customer ID");
  }

  let pending = getPendingMerge();

  // Never submit a pending merge to a different customer.
  if (pending && pending.customerId !== customerId) {
    throw new Error(
      "Pending cart merge belongs to another customer"
    );
  }

  if (!pending) {
    const guestItems = readGuestItems();

    if (guestItems.length > 0) {
      pending = {
        customerId,
        mergeId: crypto.randomUUID(),
        items: guestItems,
      };

      // Save the operation before sending the API request.
      localStorage.setItem(
        PENDING_MERGE_KEY,
        JSON.stringify(pending)
      );
    }
  }

  if (pending) {
    await mergeCustomerCart({
      mergeId: pending.mergeId,
      items: pending.items,
    });

    // Only clear the guest cart after confirmed success.
    localStorage.removeItem(GUEST_CART_KEY);
    localStorage.removeItem(PENDING_MERGE_KEY);
  }

  return fetchCustomerCart();
}
