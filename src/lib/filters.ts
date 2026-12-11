import { SELLER_MAP } from "./sellers";
import { CATEGORY_LABEL, COLOR_LABEL, LOCATION_LABEL, MATERIAL_LABEL, SEASON_LABEL } from "./labels";
import type { Filters, Product, SortKey } from "./types";

export const EMPTY_FILTERS: Filters = {
  q: "",
  category: "all",
  locations: [],
  materials: [],
  sizes: [],
  colors: [],
  seasons: [],
  sellerIds: [],
  priceMin: null,
  priceMax: null,
};

export type FacetKey =
  | "category"
  | "locations"
  | "materials"
  | "sizes"
  | "colors"
  | "seasons"
  | "sellerIds"
  | "price";

/** Apply all filters, optionally ignoring one facet (used for live facet counts). */
export function applyFilters(items: Product[], f: Filters, skip?: FacetKey): Product[] {
  const q = f.q.trim().toLowerCase();
  return items.filter((p) => {
    const s = SELLER_MAP[p.sellerId];
    if (q) {
      const hay = `${p.title} ${s.name} ${MATERIAL_LABEL[p.material]} ${COLOR_LABEL[p.color]} ${LOCATION_LABEL[s.location]} ${s.address ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (skip !== "category" && f.category !== "all" && p.category !== f.category) return false;
    if (skip !== "locations" && f.locations.length && !f.locations.includes(s.location)) return false;
    if (skip !== "materials" && f.materials.length && !f.materials.includes(p.material)) return false;
    if (skip !== "sizes" && f.sizes.length && !f.sizes.some((z) => p.sizes.includes(z))) return false;
    if (skip !== "colors" && f.colors.length && !f.colors.includes(p.color)) return false;
    if (skip !== "seasons" && f.seasons.length && !f.seasons.includes(p.season)) return false;
    if (skip !== "sellerIds" && f.sellerIds.length && !f.sellerIds.includes(p.sellerId)) return false;
    if (skip !== "price") {
      if (f.priceMin !== null && p.price < f.priceMin) return false;
      if (f.priceMax !== null && p.price > f.priceMax) return false;
    }
    return true;
  });
}

export function sortProducts(items: Product[], sort: SortKey): Product[] {
  const arr = [...items];
  switch (sort) {
    case "price_asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price_desc":
      return arr.sort((a, b) => b.price - a.price);
    case "rating":
      return arr.sort((a, b) => SELLER_MAP[b.sellerId].rating - SELLER_MAP[a.sellerId].rating || a.price - b.price);
    case "discount":
      return arr.sort((a, b) => (b.discountPct ?? 0) - (a.discountPct ?? 0) || a.price - b.price);
    default:
      return arr.sort(
        (a, b) =>
          b.popularity + SELLER_MAP[b.sellerId].rating * 8 - (a.popularity + SELLER_MAP[a.sellerId].rating * 8),
      );
  }
}

export interface Chip {
  key: string;
  label: string;
  remove: (f: Filters) => Filters;
}

const without = <T,>(arr: T[], v: T) => arr.filter((x) => x !== v);

export function activeChips(f: Filters): Chip[] {
  const chips: Chip[] = [];
  if (f.q.trim()) chips.push({ key: "q", label: `ძიება: „${f.q.trim()}“`, remove: (x) => ({ ...x, q: "" }) });
  if (f.category !== "all")
    chips.push({ key: "cat", label: CATEGORY_LABEL[f.category], remove: (x) => ({ ...x, category: "all" }) });
  f.locations.forEach((l) =>
    chips.push({ key: `l-${l}`, label: LOCATION_LABEL[l], remove: (x) => ({ ...x, locations: without(x.locations, l) }) }),
  );
  f.materials.forEach((m) =>
    chips.push({ key: `m-${m}`, label: MATERIAL_LABEL[m], remove: (x) => ({ ...x, materials: without(x.materials, m) }) }),
  );
  f.sizes.forEach((z) =>
    chips.push({ key: `z-${z}`, label: `ზომა ${z}`, remove: (x) => ({ ...x, sizes: without(x.sizes, z) }) }),
  );
  f.colors.forEach((c) =>
    chips.push({ key: `co-${c}`, label: COLOR_LABEL[c], remove: (x) => ({ ...x, colors: without(x.colors, c) }) }),
  );
  f.seasons.forEach((s) =>
    chips.push({ key: `s-${s}`, label: SEASON_LABEL[s], remove: (x) => ({ ...x, seasons: without(x.seasons, s) }) }),
  );
  f.sellerIds.forEach((id) =>
    chips.push({
      key: `sel-${id}`,
      label: SELLER_MAP[id]?.name ?? id,
      remove: (x) => ({ ...x, sellerIds: without(x.sellerIds, id) }),
    }),
  );
  if (f.priceMin !== null || f.priceMax !== null)
    chips.push({
      key: "price",
      label: `${f.priceMin ?? "…"} – ${f.priceMax ?? "…"} ₾`,
      remove: (x) => ({ ...x, priceMin: null, priceMax: null }),
    });
  return chips;
}
