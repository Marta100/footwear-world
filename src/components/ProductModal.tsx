"use client";

import { useEffect, useState } from "react";
import { PRODUCT_MAP } from "@/lib/catalog";
import {
  CATEGORY_LABEL,
  COLOR_LABEL,
  COLOR_SWATCH,
  ONLINE_BASELINE,
  MATERIAL_LABEL,
  SEASON_LABEL,
  STYLE_LABEL,
  deliveryLabel,
  formatPrice,
} from "@/lib/labels";
import { SELLER_MAP } from "@/lib/sellers";
import { SIZE_REQUIRED_MSG, useStore } from "@/lib/store";
import { IconArrow, IconBag, IconCheck, IconHeart, IconMinus, IconPlus, IconTruck, IconX } from "./icons";
import { ShoeArt } from "./ShoeArt";
import { DiscountBadge, Overlay, Price, Rating, SellerAvatar, StorePlace } from "./ui";

interface Props {
  productId: string | null;
  onClose: () => void;
  onOpenSeller: (sellerId: string) => void;
}

export function ProductModal({ productId, onClose, onOpenSeller }: Props) {
  const p = productId ? PRODUCT_MAP[productId] : null;
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const [size, setSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const [needSize, setNeedSize] = useState(false);

  useEffect(() => {
    setSize(null);
    setQty(1);
    setView(0);
    setNeedSize(false);
  }, [productId]);

  if (!p) return null;
  const s = SELLER_MAP[p.sellerId];
  const fav = isFavorite(p.id);

  return (
    <Overlay open onClose={onClose} label={p.title} wide>
      <div className="pm">
        <div className="pm-gallery">
          <div className="pm-stage">
            <ShoeArt style={p.style} color={p.color} material={p.material} winter={p.season === "winter"} mirror={view === 1} className="art" />
            <div className="media-badges">
              <DiscountBadge pct={p.discountPct} />
            </div>
          </div>
          <div className="pm-thumbs">
            {[0, 1].map((v) => (
              <button key={v} className={view === v ? "on" : ""} onClick={() => setView(v)} aria-label={v === 0 ? "გარე ხედი" : "შიდა ხედი"}>
                <ShoeArt style={p.style} color={p.color} material={p.material} winter={p.season === "winter"} mirror={v === 1} className="art" />
              </button>
            ))}
          </div>
          <div className="pm-priority">
            <span className="eyebrow">ამ შეთავაზების პრიორიტეტი</span>
            <strong>{p.priority}</strong>
            <ul className="hl-list">
              {p.highlights.map((h) => (
                <li key={h.text} className={h.good ? "good" : "bad"}>
                  {h.good ? <IconCheck size={14} /> : <IconX size={14} />}
                  {h.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pm-info">
          <div className="pm-seller-row">
            <button className="pm-seller-link" onClick={() => onOpenSeller(s.id)}>
              {s.name} <IconArrow size={14} />
            </button>
            <StorePlace seller={s} />
          </div>
          <h2 className="pm-title">{p.title}</h2>
          <div className="pm-badges">
            <span className={`mat mat-${p.material}`}>{MATERIAL_LABEL[p.material]}</span>
          </div>

          <div className="pm-price-row">
            <Price value={p.price} old={p.oldPrice} size="lg" />
            {p.oldPrice && <span className="pm-rel">დაზოგავთ {formatPrice(p.oldPrice - p.price)}</span>}
          </div>

          <div className="pm-block">
            <div className="pm-label">
              ზომა{" "}
              <span className="muted">
                · {size !== null ? `არჩეულია ${size}` : "აირჩიეთ ზომა"} · მარაგშია {p.stock} წყვილი
              </span>
            </div>
            <div className={`size-grid ${needSize ? "need" : ""}`} role="group" aria-label="ზომა">
              {p.sizes.map((z) => (
                <button
                  key={z}
                  className={`size ${size === z ? "on" : ""}`}
                  aria-pressed={size === z}
                  onClick={() => {
                    setSize(z);
                    setNeedSize(false);
                  }}
                >
                  {z}
                </button>
              ))}
            </div>
            {needSize && (
              <p className="size-warn" role="alert">
                {SIZE_REQUIRED_MSG}
              </p>
            )}
          </div>

          <div className="pm-actions">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="შემცირება">
                <IconMinus size={16} />
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(10, qty + 1))} aria-label="გაზრდა">
                <IconPlus size={16} />
              </button>
            </div>
            <button
              className="btn btn-primary btn-lg grow"
              onClick={() => {
                if (size === null) {
                  setNeedSize(true);
                  return;
                }
                addToCart(p.id, size, qty);
              }}
            >
              <IconBag size={18} /> კალათაში დამატება · {formatPrice(p.price * qty)}
            </button>
            <button className={`btn btn-outline btn-lg icon-only ${fav ? "fav-on" : ""}`} onClick={() => toggleFavorite(p.id)} aria-label="ფავორიტები" aria-pressed={fav}>
              <IconHeart size={18} filled={fav} />
            </button>
          </div>

          <dl className="specs">
            <div><dt>აუდიტორია</dt><dd>{CATEGORY_LABEL[p.category]}</dd></div>
            <div><dt>ტიპი</dt><dd>{STYLE_LABEL[p.style]}</dd></div>
            <div><dt>მასალა</dt><dd>{MATERIAL_LABEL[p.material]}</dd></div>
            <div>
              <dt>ფერი</dt>
              <dd><span className="sw-dot" style={{ background: COLOR_SWATCH[p.color] }} />{COLOR_LABEL[p.color]}</dd>
            </div>
            <div><dt>სეზონი</dt><dd>{SEASON_LABEL[p.season]}</dd></div>
            <div><dt>ზომები</dt><dd>{p.sizes[0]}–{p.sizes[p.sizes.length - 1]}</dd></div>
          </dl>

          <div className="seller-mini">
            <SellerAvatar seller={s} size={44} />
            <div className="grow">
              <div className="sm-name">
                {s.name} <StorePlace seller={s} />
              </div>
              <div className="sm-tag">„{s.tagline}“</div>
              <div className="sm-facts">
                <Rating value={s.rating} reviews={s.reviews} />
                <span><IconTruck size={13} /> {ONLINE_BASELINE} · {deliveryLabel(s.deliveryDays)}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </Overlay>
  );
}
