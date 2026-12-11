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

## Accounts, checkout and photos

- **Accounts (demo):** registration, sign-in, "quick demo login" (`demo@footwear.ge` / `demo2026`), and a header menu with My Orders, Saved Favorites and Log Out. Everything is stored in this browser's `localStorage` (`src/lib/auth.tsx`). Passwords are kept only as a salted SHA-256 hash. This is a showcase, not real security; a live shop needs a backend.
- **Checkout:** delivery details (auto-filled from the profile, guests allowed) → payment method (Visa/Mastercard card form with formatting and Luhn/expiry checks, or pay the courier) → summary → simulated payment → receipt. Orders are saved to My Orders and the cart is cleared. Only the card brand and last 4 digits are stored, never the full number or CVC. No money moves; test with `4242 4242 4242 4242`.
- **Photos:** real product photography from Unsplash (`images.unsplash.com`, Unsplash License), mapped by category and shoe style in `src/lib/photos.ts`. Shots with visible brand logos were left out because the stores are fictional. `next.config.ts` allows that host in `images.remotePatterns`.
