# ფეხსაცმლის სამყარო (Footwear World)

A Georgian-language demo footwear storefront with an editorial, boutique-style design. It brings together 20 fictional shops, is built with Next.js (App Router) and TypeScript with plain CSS, and runs entirely on the client with mock data.

## Run

```bash
npm install
npm run dev     # http://localhost:3001
npm run build && npm start
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/lib/sellers.ts` | 20 demo shops with location (a street address, a market spot, another city or online only), delivery, exchange, warranty, perks. `tier` is internal (it drives pricing only) and is never shown in the UI |
| `src/lib/catalog.ts` | 12 shared models × 5 shops + 40 one-off items = 100 listings. A seeded RNG keeps prices deterministic and unique. Exactly 10 items (4 women, 3 men, 3 kids) are priced 20–50 ₾; 50 items get discounts of 10–40% |
| `src/lib/filters.ts` | Faceted filtering, sorting (including discounted items first), active chips |
| `src/lib/store.tsx` | Cart, favorites, and toasts (context, saved to localStorage) |
| `src/components/ShoeArt.tsx` | Procedural SVG footwear (12 styles × colors × material textures), so images work offline |
| `src/components/*` | Catalog cards, filter sidebar/drawer, detail modal, cart/favorites drawer, sellers directory and profiles |

All sellers, prices, and orders are fictional; checkout is simulated.
