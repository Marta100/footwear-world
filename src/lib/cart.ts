import { PRODUCT_MAP } from "./catalog";
import { SELLER_MAP } from "./sellers";
import type { CartLine } from "./store";
import type { Seller } from "./types";

export interface SellerGroup {
  seller: Seller;
  lines: CartLine[];
  subtotal: number;
  /** This store's courier fee for this order (0 when free) */
  delivery: number;
  /** How much more to spend at this store for free delivery (0 if n/a) */
  toFree: number;
}

export interface CartTotals {
  groups: SellerGroup[];
  subtotal: number;
  delivery: number;
  savings: number;
  total: number;
  items: number;
}

/** Each store ships its own parcel, so delivery is charged per store. */
export function computeCart(cart: CartLine[]): CartTotals {
  const map = new Map<string, CartLine[]>();
  for (const l of cart) {
    const sid = PRODUCT_MAP[l.productId].sellerId;
    map.set(sid, [...(map.get(sid) ?? []), l]);
  }
  const groups = [...map.entries()].map(([sid, lines]) => {
    const seller = SELLER_MAP[sid];
    const subtotal = lines.reduce((n, l) => n + PRODUCT_MAP[l.productId].price * l.qty, 0);
    const free = seller.freeDeliveryFrom !== null && subtotal >= seller.freeDeliveryFrom;
    const delivery = free ? 0 : seller.deliveryFee;
    const toFree = seller.freeDeliveryFrom && !free ? seller.freeDeliveryFrom - subtotal : 0;
    return { seller, lines, subtotal, delivery, toFree };
  });
  const subtotal = groups.reduce((n, g) => n + g.subtotal, 0);
  const delivery = groups.reduce((n, g) => n + g.delivery, 0);
  const savings = cart.reduce((n, l) => {
    const p = PRODUCT_MAP[l.productId];
    return n + (p.oldPrice ? (p.oldPrice - p.price) * l.qty : 0);
  }, 0);
  return { groups, subtotal, delivery, savings, total: subtotal + delivery, items: cart.reduce((n, l) => n + l.qty, 0) };
}
