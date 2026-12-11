"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/lib/catalog";
import { EMPTY_FILTERS, activeChips, applyFilters, sortProducts } from "@/lib/filters";
import { CATEGORY_LABEL, SORT_LABEL } from "@/lib/labels";
import { StoreProvider, useStore } from "@/lib/store";
import type { Category, Filters, SortKey } from "@/lib/types";
import { CartDrawer } from "./CartDrawer";
import { FilterPanel } from "./FilterPanel";
import { IconArrow, IconBag, IconFilter, IconHeart, IconSearch, IconX } from "./icons";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { SellerModal, SellersView } from "./SellersView";
import { ShoeArt } from "./ShoeArt";
import { Overlay } from "./ui";

type View = "catalog" | "sellers";

export default function MarketplaceApp() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

const CATEGORY_TILES: { key: Category; title: string; sub: string; art: Parameters<typeof ShoeArt>[0] }[] = [
  { key: "women", title: "ქალის", sub: "ბალეტკები, ჩელსი, ქუსლები", art: { style: "ankle", color: "beige", material: "suede" } },
  { key: "men", title: "მამაკაცის", sub: "ლოფერები, ოქსფორდები, სნიკერები", art: { style: "loafer", color: "brown", material: "natural" } },
  { key: "kids", title: "ბავშვის", sub: "ლიპუჩიანი კედები და ზამთრის ჩექმები", art: { style: "velcro", color: "blue", material: "textile" } },
];

function Shell() {
  const { cartCount, favorites, toasts } = useStore();
  const [view, setView] = useState<View>("catalog");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [productId, setProductId] = useState<string | null>(null);
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<"cart" | "favorites" | null>(null);
  const [mobileFilters, setMobileFilters] = useState(false);

  const deferred = useDeferredValue(filters);
  const results = useMemo(() => sortProducts(applyFilters(PRODUCTS, deferred), sort), [deferred, sort]);
  const chips = activeChips(filters);

  const openProduct = useCallback((id: string) => setProductId(id), []);
  const openSeller = useCallback((id: string) => {
    setProductId(null);
    setSellerId(id);
  }, []);

  const scrollToCatalog = () =>
    requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }));

  const showSellerItems = useCallback((id: string) => {
    setSellerId(null);
    setFilters({ ...EMPTY_FILTERS, sellerIds: [id] });
    setView("catalog");
    requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }));
  }, []);

  const goCategory = (c: Category | "all") => {
    setFilters({ ...filters, category: c });
    if (sort === "discount") setSort("recommended");
    setView("catalog");
    scrollToCatalog();
  };

  const goDiscounts = () => {
    setSort("discount");
    setView("catalog");
    scrollToCatalog();
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const navItems: { key: string; label: string; active: boolean; onClick: () => void }[] = [
    ...(["all", "women", "men", "kids"] as (Category | "all")[]).map((c) => ({
      key: c,
      label: c === "all" ? "ყველა" : CATEGORY_LABEL[c],
      active: view === "catalog" && sort !== "discount" && filters.category === c,
      onClick: () => goCategory(c),
    })),
    { key: "sale", label: "ფასდაკლება", active: view === "catalog" && sort === "discount", onClick: goDiscounts },
    { key: "stores", label: "მაღაზიები", active: view === "sellers", onClick: () => setView("sellers") },
  ];

  const collectionTitle =
    sort === "discount"
      ? "ფასდაკლებული ფეხსაცმელები"
      : filters.category === "all"
        ? "ყველა ფეხსაცმელი"
        : `${CATEGORY_LABEL[filters.category]} კოლექცია`;

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <button
            className="logo"
            onClick={() => {
              setView("catalog");
              setFilters(EMPTY_FILTERS);
              setSort("recommended");
            }}
            aria-label="მთავარი"
          >
            ფეხსაცმლის <em>სამყარო</em>
          </button>

          <nav className="nav" aria-label="ნავიგაცია">
            {navItems.map((n) => (
              <button key={n.key} className={`${n.active ? "on" : ""} ${n.key === "sale" ? "nav-sale" : ""}`} onClick={n.onClick}>
                {n.label}
              </button>
            ))}
          </nav>

          <div className="top-tools">
            <label className="search">
              <IconSearch size={16} />
              <input
                placeholder="ძიება"
                aria-label="ძიება"
                value={filters.q}
                onChange={(e) => {
                  setFilters({ ...filters, q: e.target.value });
                  if (view !== "catalog") setView("catalog");
                }}
              />
              {filters.q && (
                <button onClick={() => setFilters({ ...filters, q: "" })} aria-label="გასუფთავება">
                  <IconX size={14} />
                </button>
              )}
            </label>
            <button className="top-btn" onClick={() => setDrawer("favorites")} aria-label="ფავორიტები">
              <IconHeart size={20} />
              {favorites.length > 0 && <span className="bubble" />}
            </button>
            <button className="top-btn" onClick={() => setDrawer("cart")} aria-label="კალათა">
              <IconBag size={20} />
              {cartCount > 0 && <span className="bubble bubble-n">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      <main>
        {view === "catalog" && (
          <>
            <section className="hero">
              <div className="container hero-inner">
                <div className="hero-copy">
                  <span className="eyebrow">ზამთრის კოლექცია · 2026</span>
                  <h1>
                    ნაბიჯი, რომელიც
                    <br />
                    შენს სტილს ჰყვება
                  </h1>
                  <div className="hero-cta">
                    <button className="btn btn-primary btn-lg" onClick={scrollToCatalog}>
                      კოლექციის ნახვა <IconArrow size={16} />
                    </button>
                    <button className="btn btn-text" onClick={goDiscounts}>
                      ფასდაკლებები
                    </button>
                  </div>
                </div>
                <div className="hero-visual" aria-hidden>
                  <div className="hv-back">
                    <ShoeArt style="chelsea" color="brown" material="natural" plate={false} className="art" />
                  </div>
                  <div className="hv-front">
                    <ShoeArt style="sneaker" color="white" material="natural" plate={false} mirror className="art" />
                  </div>
                </div>
              </div>
            </section>

            <section className="container tiles">
              {CATEGORY_TILES.map((t) => (
                <button key={t.key} className="tile" onClick={() => goCategory(t.key)}>
                  <div className="tile-art">
                    <ShoeArt {...t.art} plate={false} className="art" />
                  </div>
                  <div className="tile-copy">
                    <h3>{t.title}</h3>
                    <p>{t.sub}</p>
                    <span>
                      ნახვა <IconArrow size={14} />
                    </span>
                  </div>
                </button>
              ))}
            </section>

            <div className="container catalog" id="catalog">
              <aside className="sidebar" aria-label="ფილტრები">
                <div className="sidebar-head">
                  <h2>ფილტრები</h2>
                  {chips.length > 0 && (
                    <button className="link-btn" onClick={() => setFilters(EMPTY_FILTERS)}>
                      გასუფთავება
                    </button>
                  )}
                </div>
                <FilterPanel filters={filters} setFilters={setFilters} />
              </aside>

              <section className="results">
                <div className="toolbar">
                  <h2>{collectionTitle}</h2>
                  <div className="toolbar-right">
                    <button className="btn btn-outline btn-sm mobile-only" onClick={() => setMobileFilters(true)}>
                      <IconFilter size={16} /> ფილტრები {chips.length > 0 && <span className="dot-on" />}
                    </button>
                    <label className="sort">
                      <span>დალაგება</span>
                      <select className="select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                        {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                          <option key={k} value={k}>
                            {SORT_LABEL[k]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {chips.length > 0 && (
                  <div className="active-chips">
                    {chips.map((c) => (
                      <button key={c.key} className="achip" onClick={() => setFilters(c.remove(filters))}>
                        {c.label} <IconX size={12} />
                      </button>
                    ))}
                    <button className="link-btn" onClick={() => setFilters(EMPTY_FILTERS)}>
                      ფილტრების გასუფთავება
                    </button>
                  </div>
                )}

                {results.length === 0 ? (
                  <div className="empty big">
                    <div className="empty-ico">
                      <IconSearch size={26} />
                    </div>
                    <h3>ამ კრიტერიუმებით ფეხსაცმელი ვერ მოიძებნა</h3>
                    <p>სცადეთ ფასის დიაპაზონის გაფართოება ან ზოგიერთი ფილტრის მოხსნა.</p>
                    <button className="btn btn-primary" onClick={() => setFilters(EMPTY_FILTERS)}>
                      ფილტრების გასუფთავება
                    </button>
                  </div>
                ) : (
                  <div className={`grid ${deferred !== filters ? "stale" : ""}`}>
                    {results.map((p) => (
                      <ProductCard key={p.id} product={p} onOpen={openProduct} />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}

        {view === "sellers" && (
          <div className="container page-pad">
            <SellersView onShowSellerItems={showSellerItems} onOpenSeller={openSeller} />
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <span className="logo logo-sm">
              ფეხსაცმლის <em>სამყარო</em>
            </span>
            <p>
              სადემონსტრაციო ვიტრინა. ყველა მაღაზია, ფასი და შეკვეთა გამოგონილია და ემსახურება მხოლოდ ჩვენებას.
            </p>
          </div>
          <p className="muted">© 2026 · ფასები ლარში (₾)</p>
        </div>
      </footer>

      <Overlay open={mobileFilters} onClose={() => setMobileFilters(false)} variant="drawer-left" label="ფილტრები">
        <div className="drawer">
          <div className="drawer-head">
            <h2>ფილტრები</h2>
          </div>
          <div className="drawer-body">
            <FilterPanel filters={filters} setFilters={setFilters} />
          </div>
          <div className="drawer-foot foot-actions">
            <button className="btn btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
              გასუფთავება
            </button>
            <button className="btn btn-primary grow" onClick={() => setMobileFilters(false)}>
              შედეგების ნახვა
            </button>
          </div>
        </div>
      </Overlay>

      <SellerModal sellerId={sellerId} onClose={() => setSellerId(null)} onOpenProduct={openProduct} onShowSellerItems={showSellerItems} />
      <ProductModal productId={productId} onClose={() => setProductId(null)} onOpenSeller={openSeller} />
      <CartDrawer
        open={drawer}
        setOpen={setDrawer}
        onOpenProduct={(id) => {
          setDrawer(null);
          setProductId(id);
        }}
      />

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
