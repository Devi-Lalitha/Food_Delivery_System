"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { initialFoodItems } from "../data/foodData";
import { getProducts } from "../lib/api";

/* =========================================================
   Cart & Menu Context (src/context/CartContext.jsx)
   Manages:
   - Food products loaded from FastAPI GET /products (with initial fallback)
   - Shopping cart items persisted in browser localStorage (no passwords or tokens)
   - Toast notifications across the app
========================================================= */

const CART_STORAGE_KEY = "foodie_express_cart";
const CartContext = createContext(null);

function readCartFromStorage() {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [foods, setFoods] = useState(initialFoodItems);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const showNotification = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  // Load live food products from FastAPI SQLite database
  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const apiProducts = await getProducts();
      if (Array.isArray(apiProducts) && apiProducts.length > 0) {
        setFoods(apiProducts);
      }
    } catch {
      // Keep fallback initialFoodItems if backend is temporarily offline
      setFoods((prev) => (prev.length > 0 ? prev : initialFoodItems));
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Load cart from localStorage and fetch products on mount
  useEffect(() => {
    setCart(readCartFromStorage());
    setIsHydrated(true);
    refreshProducts();
  }, [refreshProducts]);

  // Save cart changes to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cart, isHydrated]);

  // Auto-hide toast notifications after 3 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalAmount = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const deliveryFee = 0;
  const totalCartAmount = subtotalAmount + deliveryFee;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title =
        totalCartItems > 0
          ? `Foodie Express (${totalCartItems} in Cart)`
          : "Foodie Express | Online Food Delivery";
    }
  }, [totalCartItems]);

  const addToCart = (foodItem) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === foodItem.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === foodItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...foodItem, quantity: 1 }];
    });
    showNotification(`${foodItem.name} added to cart!`, "success");
  };

  const updateQuantity = (foodId, change) => {
    const targetItem = cart.find((item) => item.id === foodId);
    if (!targetItem) return;

    const updatedQuantity = targetItem.quantity + change;
    if (updatedQuantity < 1) {
      setCart((prevCart) => prevCart.filter((item) => item.id !== foodId));
      showNotification(`${targetItem.name} removed from cart.`, "error");
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === foodId ? { ...item, quantity: updatedQuantity } : item
      )
    );
  };

  const removeFromCart = (foodId) => {
    const targetItem = cart.find((item) => item.id === foodId);
    setCart((prevCart) => prevCart.filter((item) => item.id !== foodId));
    if (targetItem) {
      showNotification(`${targetItem.name} removed from cart.`, "error");
    }
  };

  const clearCart = (silent = false) => {
    if (cart.length === 0) {
      if (!silent) showNotification("Your cart is already empty.", "error");
      return;
    }
    setCart([]);
    if (!silent) showNotification("Cart cleared.", "success");
  };

  return (
    <CartContext.Provider
      value={{
        foods,
        productsLoading,
        cart,
        toast,
        totalCartItems,
        subtotalAmount,
        deliveryFee,
        totalCartAmount,
        refreshProducts,
        showNotification,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
      {toast && (
        <div
          className={`toast-message ${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
