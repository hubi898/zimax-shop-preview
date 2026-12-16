"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { previewProduct } from "@/lib/preview-client";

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
const PREVIEW_CART_KEY = "zimax-preview-cart";
const preview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";

function readPreviewLines() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREVIEW_CART_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((line) => ({ id: Number(line.id), qty: Math.max(1, Number(line.qty) || 1) }))
      .filter((line) => line.id);
  } catch {
    return [];
  }
}

function writePreviewLines(lines: { id: number; qty: number }[]) {
  localStorage.setItem(PREVIEW_CART_KEY, JSON.stringify(lines));
}

function previewCart(locale: Locale, lines: { id: number; qty: number }[]): CartState {
  const items = lines.flatMap((line) => {
    const product = previewProduct(line.id);
    if (!product) return [];
    const name = product.name[locale] || product.name.sr;
    const slug = product.slug[locale] || product.slug.sr;
    return [
      {
        id: product.id,
        name,
        slug,
        sku: product.sku,
        price: product.price,
        qty: line.qty,
        imageUrl: product.image,
        imageKey: null,
        orderable: product.orderable,
        line: product.price * line.qty,
      },
    ];
  });
  return {
    items,
    count: items.reduce((sum, item) => sum + item.qty, 0),
    total: items.reduce((sum, item) => sum + item.line, 0),
  };
}

export function ShopProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [], total: 0, count: 0 });
  const [wish, setWish] = useState<number[]>([]);
  const [compare, setCompare] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  const refreshCart = useCallback(async () => {
    if (preview) {
      setCart(previewCart(locale, readPreviewLines()));
      return;
    }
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
      if (preview) {
        const product = previewProduct(productId);
        if (!product?.orderable) return false;
        const lines = readPreviewLines();
        const line = lines.find((item) => item.id === productId);
        if (line) line.qty += qty;
        else lines.push({ id: productId, qty });
        writePreviewLines(lines);
        setCart(previewCart(locale, lines));
        return true;
      }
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
      if (preview) {
        const lines = readPreviewLines().map((line) => (line.id === productId ? { ...line, qty: Math.max(1, qty) } : line));
        writePreviewLines(lines);
        setCart(previewCart(locale, lines));
        return;
      }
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
      if (preview) {
        const lines = readPreviewLines().filter((line) => line.id !== productId);
        writePreviewLines(lines);
        setCart(previewCart(locale, lines));
        return;
      }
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
