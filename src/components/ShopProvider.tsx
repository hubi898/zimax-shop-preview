"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";

export type CartItem = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  price: number;
  qty: number;
  imageUrl: string | null;
  imageKey: string | null;
  orderable: boolean;
  line: number;
};

type CartState = { items: CartItem[]; total: number; count: number };

type ShopContextValue = {
  locale: Locale;
  cart: CartState;
  wish: number[];
  compare: number[];
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, qty?: number) => Promise<boolean>;
  setQty: (productId: number, qty: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  toggleWish: (productId: number) => void;
  toggleCompare: (productId: number) => boolean;
};

const ShopContext = createContext<ShopContextValue | null>(null);
const WISH_KEY = "zimax-wish";
const COMPARE_KEY = "zimax-compare";

export function ShopProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [], total: 0, count: 0 });
  const [wish, setWish] = useState<number[]>([]);
  const [compare, setCompare] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  const refreshCart = useCallback(async () => {
    const response = await fetch(`/api/cart?locale=${locale}`, { cache: "no-store" });
    if (response.ok) setCart(await response.json());
  }, [locale]);

  useEffect(() => {
    refreshCart();
    try {
      const savedWish = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      const savedCompare = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
      if (Array.isArray(savedWish)) setWish(savedWish.map(Number).filter(Boolean));
      if (Array.isArray(savedCompare)) setCompare(savedCompare.map(Number).filter(Boolean));
    } catch {
      /* ignore broken local storage */
    }
    setReady(true);
  }, [refreshCart]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(wish));
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compare));
  }, [wish, compare, ready]);

  const addToCart = useCallback(
    async (productId: number, qty = 1) => {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty, locale }),
      });
      if (!response.ok) return false;
      setCart(await response.json());
      return true;
    },
    [locale],
  );

  const setQty = useCallback(
    async (productId: number, qty: number) => {
      const response = await fetch("/api/cart/items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty, locale }),
      });
      if (response.ok) setCart(await response.json());
    },
    [locale],
  );

  const removeFromCart = useCallback(
    async (productId: number) => {
      const response = await fetch(`/api/cart/items?productId=${productId}&locale=${locale}`, { method: "DELETE" });
      if (response.ok) setCart(await response.json());
    },
    [locale],
  );

  const toggleWish = useCallback((productId: number) => {
    setWish((current) => (current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]));
  }, []);

  const toggleCompare = useCallback((productId: number) => {
    let allowed = true;
    setCompare((current) => {
      if (current.includes(productId)) return current.filter((id) => id !== productId);
      if (current.length >= 4) {
        allowed = false;
        return current;
      }
      return [...current, productId];
    });
    return allowed;
  }, []);

  const value = useMemo(
    () => ({ locale, cart, wish, compare, refreshCart, addToCart, setQty, removeFromCart, toggleWish, toggleCompare }),
    [locale, cart, wish, compare, refreshCart, addToCart, setQty, removeFromCart, toggleWish, toggleCompare],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("ShopProvider is missing");
  return value;
}
