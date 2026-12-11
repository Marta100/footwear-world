"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { productsBySeller } from "@/lib/catalog";
import { LOCATION_GROUPS, LOCATION_LABEL, ONLINE_BASELINE, deliveryLabel, formatPrice, isMarket } from "@/lib/labels";
import { SELLERS, SELLER_MAP } from "@/lib/sellers";
import { IconArrow, IconCheck, IconTruck, IconX } from "./icons";
import { ProductCard } from "./ProductCard";
import { Overlay, Rating, SellerAvatar, StorePlace } from "./ui";

interface ViewProps {
  onShowSellerItems: (sellerId: string) => void;
  onOpenSeller: (sellerId: string) => void;
}

export function SellersView({ onShowSellerItems, onOpenSeller }: ViewProps) {
  // "all" | "g:<group index>" (whole group) | "l:<location key>"
  const [place, setPlace] = useState("all");

  const list = useMemo(() => {
    if (place === "all") return SELLERS;
    if (place.startsWith("g:")) {
      const keys = LOCATION_GROUPS[Number(place.slice(2))].keys;
      return SELLERS.filter((s) => keys.includes(s.location));
    }
    return SELLERS.filter((s) => s.location === place.slice(2));
  }, [place]);

  return (
    <section className="sellers-view">
      <div className="section-head">
        <div>
          <span className="eyebrow">მაღაზიები</span>
          <h2>ჩვენი მაღაზიები</h2>
          <p className="muted">
            ყველა მაღაზია ყიდის ონლაინ და აწვდის კურიერით. ზოგს ფიზიკური მისამართიც აქვს — თბილისში, ბაზრობაზე ან სხვა ქალაქში. <span className="demo-tag">საჩვენებელი მონაცემები: მაღაზიები და მისამართები გამოგონილია</span>
          </p>
        </div>
        <div className="seller-filters">
          <select className="select" value={place} onChange={(e) => setPlace(e.target.value)} aria-label="მდებარეობა">
            <option value="all">ყველა მდებარეობა</option>
            {LOCATION_GROUPS.map((g, i) =>
              g.keys.length === 1 ? (
                <option key={g.label} value={`l:${g.keys[0]}`}>{LOCATION_LABEL[g.keys[0]]}</option>
              ) : (
                <optgroup key={g.label} label={g.label}>
                  <option value={`g:${i}`}>{g.label} — ყველა</option>
                  {g.keys.map((k) => (
                    <option key={k} value={`l:${k}`}>{LOCATION_LABEL[k]}</option>
                  ))}
                </optgroup>
              ),
            )}
          </select>
        </div>
      </div>

      <div className="seller-grid">
        {list.map((s) => {
          const items = productsBySeller(s.id);
          const prices = items.map((p) => p.price);
          return (
            <article key={s.id} className="card seller-card" style={{ "--h": s.hue } as CSSProperties}>
              <div className="sc-top">
                <SellerAvatar seller={s} size={52} />
                <div className="grow">
                  <h3>{s.name}</h3>
                  <StorePlace seller={s} />
                </div>
              </div>
              <p className="sc-tagline">„{s.tagline}“</p>
              <div className="sc-facts">
                <Rating value={s.rating} reviews={s.reviews} />
                <span><IconTruck size={13} /> კურიერით {deliveryLabel(s.deliveryDays)}</span>
              </div>
              <div className="sc-stats">
                <div><b>{formatPrice(Math.min(...prices))}</b><span>დან</span></div>
                <div><b>{formatPrice(Math.max(...prices))}</b><span>მდე</span></div>
              </div>
              <div className="sc-perks">
                {s.perks.slice(0, 2).map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
              <div className="sc-actions">
                <button className="btn btn-outline btn-sm" onClick={() => onOpenSeller(s.id)}>პროფილი</button>
                <button className="btn btn-primary btn-sm grow" onClick={() => onShowSellerItems(s.id)}>
                  ფეხსაცმლის ნახვა <IconArrow size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

interface ModalProps {
  sellerId: string | null;
  onClose: () => void;
  onOpenProduct: (id: string) => void;
  onShowSellerItems: (sellerId: string) => void;
}

export function SellerModal({ sellerId, onClose, onOpenProduct, onShowSellerItems }: ModalProps) {
  const s = sellerId ? SELLER_MAP[sellerId] : null;
  if (!s) return null;
  const items = productsBySeller(s.id).sort((a, b) => a.price - b.price);
  const facts = [
    { ok: s.tryOn, label: s.tryOn ? (isMarket(s) ? "მოზომება ბაზრობაზე" : "მოზომება მაღაზიაში") : "მოზომება არ არის" },
    { ok: s.exchangeDays >= 14, label: `გაცვლა ${s.exchangeDays} დღე` },
    { ok: s.warrantyMonths >= 6, label: s.warrantyMonths ? `გარანტია ${s.warrantyMonths} თვე` : "გარანტიის გარეშე" },
    { ok: s.deliveryDays <= 1, label: `მიტანა ${deliveryLabel(s.deliveryDays)}` },
  ];

  return (
    <Overlay open onClose={onClose} label={s.name} wide>
      <div className="sp">
        <header className="sp-banner" style={{ "--h": s.hue } as CSSProperties}>
          <SellerAvatar seller={s} size={72} />
          <div className="grow">
            <span className="demo-tag">სადემონსტრაციო მაღაზია</span>
            <h2 className="sp-name">
              {s.name} <StorePlace seller={s} />
            </h2>
            <p className="sp-tag">„{s.tagline}“</p>
            <div className="sc-facts">
              <Rating value={s.rating} reviews={s.reviews} />
              <span>ბაზარზე {s.since} წლიდან</span>
            </div>
          </div>
        </header>

        <div className="sp-grid">
          <div className="sp-facts">
            {facts.map((f) => (
              <div key={f.label} className={f.ok ? "good" : "bad"}>
                {f.ok ? <IconCheck size={15} /> : <IconX size={15} />}
                {f.label}
              </div>
            ))}
            <div className="good">
              <IconCheck size={15} />
              {ONLINE_BASELINE}
            </div>
            <div className="neutral">
              <IconTruck size={15} />
              {s.deliveryFee ? `მიტანა ${s.deliveryFee} ₾` : "უფასო მიტანა"}
              {s.freeDeliveryFrom ? ` · უფასო ${s.freeDeliveryFrom} ₾-დან` : ""}
            </div>
          </div>
          <div className="sp-perks">
            {s.perks.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </div>

        <div className="sp-items-head">
          <h3>მაღაზიის კოლექცია</h3>
          <button className="btn btn-outline btn-sm" onClick={() => onShowSellerItems(s.id)}>
            კატალოგში გაფილტვრა <IconArrow size={14} />
          </button>
        </div>
        <div className="grid grid-compact">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={onOpenProduct} />
          ))}
        </div>
      </div>
    </Overlay>
  );
}
