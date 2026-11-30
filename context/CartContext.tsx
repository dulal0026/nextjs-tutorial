
"use client";
import { useAuth } from "@/context/AuthContext";
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  cartReducer,
  initialCartState,
} from "@/lib/cartReducer";

import type { CartItem } from "@/types/cart";

import {
  fetchCustomerCart,
  addCustomerCartItem,
  updateCustomerCartItem,
  removeCustomerCartItem,
} from "@/lib/cart-api";
import { mapServerCartItems } from "@/lib/cart-mapper";
import { synchronizeCartAfterLogin } from "@/lib/cart-sync";

interface AddCartItem {
  productId: number;
  name: string;
  price: number;
}



interface CartContextValue {
  items: CartItem[];
  cartCount: number;
  subtotal: number;
  isReady: boolean;
  isUpdating: boolean;
  cartError: string | null;

  refreshCart: () => Promise<void>;
  recoverCart: () => Promise<void>;

  addItem: (product: AddCartItem) => Promise<void>;
  updateQuantity: (
    productId: number,
    quantity: number
  ) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}


const CartContext = createContext<CartContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "tree-shop-cart";


function saveGuestCart(items: CartItem[]): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items)
  );
}


export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(
    cartReducer,
    initialCartState
  );


function updateGuestCart(
  action: Parameters<typeof cartReducer>[1]
): void {
  if (
    isAuthLoading ||
    isAuthenticated ||
    !cartAvailable ||
    cartMode !== "guest"
  ) {
    return;
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  const parsed: unknown = saved ? JSON.parse(saved) : [];

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid guest cart storage");
  }

  const currentState = {
    items: parsed as CartItem[],
  };

  const nextState = cartReducer(currentState, action);

  saveGuestCart(nextState.items);

  dispatch({
    type: "SET_ITEMS",
    payload: nextState.items,
  });
}


  const {
    customer,
    isAuthenticated,
    isLoading: isAuthLoading,
  } = useAuth();


const sessionKey = isAuthLoading
  ? "loading"
  : isAuthenticated && customer
    ? `customer:${customer.id}`
    : "guest";

const refreshCart = async (): Promise<void> => {
  if (
    !isAuthenticated ||
    !customer ||
    !isReady ||
    cartMode !== "authenticated"
  ) {
    throw new Error("Authenticated cart is not ready");
  }

  const customerId = customer.id;
  const requestId = initializationId.current;

  const serverCart = await fetchCustomerCart();

  // Reject stale responses after logout,
  // account switching, or reinitialization.
  if (
    activeCustomerId.current !== customerId ||
    initializationId.current !== requestId
  ) {
    return;
  }

  dispatch({
    type: "SET_ITEMS",
    payload: mapServerCartItems(serverCart.items),
  });
};


const recoverCart = async (): Promise<void> => {
  const customerId = activeCustomerId.current;

  if (
    isAuthLoading ||
    !isAuthenticated ||
    !customer ||
    customerId !== customer.id
  ) {
    throw new Error("Authentication is required");
  }

  
if (mutationLock.current !== null) {
  throw new Error(
    "Wait for the current cart operation to finish"
  );
}


  const requestId = initializationId.current;

const recoveryToken = Symbol("cart-recovery");

mutationLock.current = recoveryToken;
setIsUpdating(true);
  setCartError(null);

  try {
    // Read the authoritative cart from MySQL.
    // Do not repeat the previous POST, PATCH, or DELETE.
    const serverCart = await fetchCustomerCart();

    if (
      activeCustomerId.current !== customerId ||
      initializationId.current !== requestId
    ) {
      return;
    }

    dispatch({
      type: "SET_ITEMS",
      payload: mapServerCartItems(serverCart.items),
    });

    setCartMode("authenticated");
    setIsReady(true);
    setInitializedSessionKey(sessionKey);
  } catch (error) {
    if (
      activeCustomerId.current === customerId &&
      initializationId.current === requestId
    ) {
      setCartMode("initializing");
      setIsReady(false);
      setCartError(
        error instanceof Error
          ? error.message
          : "Unable to recover cart"
      );
    }

    throw error;
  } 
finally {
  if (mutationLock.current === recoveryToken) {
    mutationLock.current = null;
    setIsUpdating(false);
  }
}

};

useEffect(() => {
  if (isAuthLoading) return;

  const requestId = ++initializationId.current;
  // Invalidate ownership of an operation from
// the previous authentication session.
mutationLock.current = null;
setIsUpdating(false);
  let cancelled = false;


setIsReady(false);
setCartMode("initializing");
setInitializedSessionKey(null);
setCartError(null);

dispatch({ type: "CLEAR_CART" });


  async function initializeCart() {
   
if (isAuthenticated) {
  try {
    if (!customer) {
      throw new Error("Authenticated customer is missing");
    }

    const serverCart =
      await synchronizeCartAfterLogin(customer.id);

    if (
      cancelled ||
      requestId !== initializationId.current
    ) {
      return;
    }

    dispatch({
      type: "SET_ITEMS",
      payload: mapServerCartItems(serverCart.items),
    });

   
setCartMode("authenticated");
setInitializedSessionKey(sessionKey);
setIsReady(true);
setCartError(null);

  } catch (error) {
    if (
      cancelled ||
      requestId !== initializationId.current
    ) {
      return;
    }

    setCartError(
      error instanceof Error
        ? error.message
        : "Unable to synchronize cart"
    );

    setCartMode("initializing");
    setIsReady(false);
  }

  return;
}


    // Restore the guest cart only when logged out.
    try {
      const savedCart =
        localStorage.getItem(STORAGE_KEY);

      const parsed: unknown = savedCart
        ? JSON.parse(savedCart)
        : [];

      const items: CartItem[] =
        Array.isArray(parsed)
          ? parsed.filter(
              (item): item is CartItem =>
                typeof item === "object" &&
                item !== null &&
                Number.isSafeInteger(item.productId) &&
                item.productId > 0 &&
                typeof item.name === "string" &&
                typeof item.price === "number" &&
                Number.isFinite(item.price) &&
                item.price >= 0 &&
                Number.isSafeInteger(item.quantity) &&
                item.quantity > 0
            )
          : [];

      if (!cancelled &&
          requestId === initializationId.current) {
        dispatch({
          type: "HYDRATE_CART",
          payload: items,
        });
      }
    } catch (error) {
      console.error(
        "Unable to restore guest cart:",
        error
      );
    }

    if (!cancelled &&
        requestId === initializationId.current) {
      setCartMode("guest");
      setIsReady(true);
    setInitializedSessionKey(sessionKey);
    }
  }

  void initializeCart();

  return () => {
    cancelled = true;
  };
}, [isAuthLoading, isAuthenticated, customer?.id, sessionKey]);

const [isReady, setIsReady] = useState(false);
const [cartMode, setCartMode] = useState<
  "initializing" | "guest" | "authenticated"
>("initializing");

const [isUpdating, setIsUpdating] = useState(false);
const [cartError, setCartError] = useState<string | null>(null);

const initializationId = useRef(0);
const mutationLock = useRef<symbol | null>(null);
const activeCustomerId = useRef<number | null>(null);


const [initializedSessionKey, setInitializedSessionKey] =
  useState<string | null>(null);

const sessionMatches =
  initializedSessionKey === sessionKey;

const cartAvailable =
  isReady && sessionMatches;


// Keep the current authenticated customer available
// to asynchronous cart operations.
activeCustomerId.current =
  isAuthenticated ? (customer?.id ?? null) : null;

async function addItem(
  product: AddCartItem
): Promise<void> {
  if (isAuthenticated) {
    await runAuthenticatedMutation(async () => {
      await addCustomerCartItem(product.productId, 1);
    });
    return;
  }

  updateGuestCart({
    type: "ADD_ITEM",
    payload: product,
  });
}

async function updateQuantity(
  productId: number,
  quantity: number
): Promise<void> {
  if (isAuthenticated) {
    const item = state.items.find(
      (item) => item.productId === productId
    );

    if (!item?.cartItemId) {
      throw new Error("Cart item ID not found");
    }

    await runAuthenticatedMutation(async () => {
      await updateCustomerCartItem(
        item.cartItemId!,
        quantity
      );
    });
    return;
  }

  updateGuestCart({
    type: "UPDATE_QUANTITY",
    payload: { productId, quantity },
  });
}

async function removeItem(
  productId: number
): Promise<void> {
  if (isAuthenticated) {
    const item = state.items.find(
      (item) => item.productId === productId
    );

    if (!item?.cartItemId) {
      throw new Error("Cart item ID not found");
    }

    await runAuthenticatedMutation(async () => {
      await removeCustomerCartItem(
        item.cartItemId!
      );
    });
    return;
  }

  updateGuestCart({
    type: "REMOVE_ITEM",
    payload: { productId },
  });
}

async function clearCart(): Promise<void> {
  if (isAuthenticated) {
    throw new Error(
      "Authenticated clear-cart API is not implemented"
    );
  }

  updateGuestCart({
    type: "CLEAR_CART",
  });
}


async function runAuthenticatedMutation(
  operation: () => Promise<void>
): Promise<void> {
  const customerId = activeCustomerId.current;
  const requestId = initializationId.current;

  if (
    !isReady ||
    cartMode !== "authenticated" ||
    customerId === null ||
    !cartAvailable 
  ) {
    throw new Error("Cart is not ready");
  }

 
if (mutationLock.current !== null) {
  throw new Error(
    "Another cart operation is in progress"
  );
}

const operationToken = Symbol("cart-mutation");

mutationLock.current = operationToken;
setIsUpdating(true);

  setCartError(null);

  try {
    
await operation();

if (
  activeCustomerId.current !== customerId ||
  initializationId.current !== requestId
) {
  return;
}

let serverCart;

try {
  serverCart = await fetchCustomerCart();
} catch {
  if (
    activeCustomerId.current === customerId &&
    initializationId.current === requestId
  ) {
    setCartError(
      "Your change may have been saved, but the cart could not be refreshed. Reload the cart before making another change."
    );

    setIsReady(false);
    setCartMode("initializing");
    setInitializedSessionKey(null);
  }

  return;
}


   
if (
  activeCustomerId.current !== customerId ||
  initializationId.current !== requestId
) {
  return;
}


    dispatch({
      type: "SET_ITEMS",
      payload: mapServerCartItems(serverCart.items),
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Cart operation failed";

    if (
  activeCustomerId.current === customerId &&
  initializationId.current === requestId
) {
  setCartError(message);
}

    throw error;
  } 
finally {
  if (mutationLock.current === operationToken) {
    mutationLock.current = null;
    setIsUpdating(false);
  }
}

}

const visibleItems = cartAvailable
  ? state.items
  : [];

const visibleCartCount = visibleItems.reduce(
  (total, item) => total + item.quantity,
  0
);

const visibleSubtotal = visibleItems.reduce(
  (total, item) => total + item.price * item.quantity,
  0
);

  return (
<CartContext.Provider
  value={{
    items: visibleItems,
    cartCount: visibleCartCount,
    subtotal: visibleSubtotal,
    isReady: cartAvailable,
    isUpdating,
    cartError,
    refreshCart,
    recoverCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  }}
>
  {children}
</CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}




