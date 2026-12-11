"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./auth";
import { PRODUCT_MAP } from "./catalog";

/** One cart line = one product in one specific size. */
export interface CartLine {
  productId: string;
  size: number;
  qty: number;
}

interface Toast {
  id: number;
  text: string;
}

interface StoreValue {
  cart: CartLine[];
  favorites: string[];
  cartCount: number;
  /** Returns false (and adds nothing) when no valid size is given. */
  addToCart: (productId: string, size: number | null, qty?: number) => boolean;
  setQty: (productId: string, size: number, qty: number) => void;
  removeFromCart: (productId: string, size: number) => void;
  clearCart: () => void;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  inCart: (productId: string) => boolean;
  toasts: Toast[];
  notify: (text: string) => void;
}

export const SIZE_REQUIRED_MSG = "გთხოვთ, ჯერ აირჩიოთ ზომა";

const StoreContext = createContext<StoreValue | null>(null);
const LS_KEY = "fw-store-v2";

const sameLine = (l: CartLine, productId: string, size: number) => l.productId === productId && l.size === size;

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, setFavorites: setUserFavorites } = useAuth();
  const [cart, setCart] = useState<CartLine[]>([]);
  /** Favorites saved while signed out; signed-in users keep theirs on their profile. */
  const [guestFavorites, setGuestFavorites] = useState<string[]>([]);
  const favorites = user ? user.favorites : guestFavorites;
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Restore persisted state after mount (keeps SSR markup identical)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const data = JSON.parse(raw) as { cart?: CartLine[]; favorites?: string[] };
        setCart(
          (data.cart ?? []).filter((l) => PRODUCT_MAP[l.productId] && PRODUCT_MAP[l.productId].sizes.includes(l.size)),
        );
        setGuestFavorites((data.favorites ?? []).filter((id) => PRODUCT_MAP[id]));
      }
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_KEY, JSON.stringify({ cart, favorites: guestFavorites }));
  }, [cart, guestFavorites, hydrated]);

  // On sign-in, favorites saved as a guest are merged into the account
  const userId = user?.id;
  useEffect(() => {
    if (!userId || guestFavorites.length === 0 || !user) return;
    setUserFavorites([...user.favorites, ...guestFavorites.filter((id) => !user.favorites.includes(id))]);
    setGuestFavorites([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const addToCart = useCallback(
    (productId: string, size: number | null, qty = 1) => {
      const product = PRODUCT_MAP[productId];
      if (size === null || !product || !product.sizes.includes(size)) {
        notify(SIZE_REQUIRED_MSG);
        return false;
      }
      setCart((c) =>
        c.some((l) => sameLine(l, productId, size))
          ? c.map((l) => (sameLine(l, productId, size) ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
          : [...c, { productId, size, qty }],
      );
      notify(`დაემატა კალათაში · ზომა ${size}`);
      return true;
    },
    [notify],
  );

  const setQty = useCallback((productId: string, size: number, qty: number) => {
    setCart((c) =>
      qty <= 0
        ? c.filter((l) => !sameLine(l, productId, size))
        : c.map((l) => (sameLine(l, productId, size) ? { ...l, qty: Math.min(10, qty) } : l)),
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: number) => {
    setCart((c) => c.filter((l) => !sameLine(l, productId, size)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback(
    (productId: string) => {
      const has = favorites.includes(productId);
      notify(has ? "ამოიშალა ფავორიტებიდან" : "შენახულია ფავორიტებში");
      const next = has ? favorites.filter((x) => x !== productId) : [...favorites, productId];
      if (user) setUserFavorites(next);
      else setGuestFavorites(next);
    },
    [favorites, notify, user, setUserFavorites],
  );

  const value = useMemo<StoreValue>(
    () => ({
      cart,
      favorites,
      cartCount: cart.reduce((n, l) => n + l.qty, 0),
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      inCart: (id) => cart.some((l) => l.productId === id),
      toasts,
      notify,
    }),
    [cart, favorites, addToCart, setQty, removeFromCart, clearCart, toggleFavorite, toasts, notify],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
