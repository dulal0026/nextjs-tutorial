
import type { ServerCartItem } from "./cart-api";
import type { CartItem } from "@/types/cart";

export function mapServerCartItems(
  items: ServerCartItem[]
): CartItem[] {
  return items.map((item) => ({
    cartItemId: item.id,
    productId: item.productId,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }));
}
