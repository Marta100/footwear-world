"use client";

import { useEffect, useState } from "react";
import { SELLER_MAP } from "@/lib/sellers";
import { SIZE_REQUIRED_MSG, useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { IconCheck, IconHeart } from "./icons";
import { ShoeArt } from "./ShoeArt";
import { DiscountBadge, Price, StorePlace } from "./ui";

interface Props {
  product: Product;
  onOpen: (id: string) => void;
}

export function ProductCard({ product: p, onOpen }: Props) {
  const { isFavorite, toggleFavorite, addToCart } = useStore();
  const s = SELLER_MAP[p.sellerId];
  const fav = isFavorite(p.id);
  // No size is ever pre-selected: the buyer must pick one explicitly
  const [size, setSize] = useState<number | null>(null);
  const [needSize, setNeedSize] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!needSize && !justAdded) return;
    const t = setTimeout(() => {
      setNeedSize(false);
      setJustAdded(false);
    }, 2200);
    return () => clearTimeout(t);
  }, [needSize, justAdded]);

  const handleAdd = () => {
    if (size === null) {
      setNeedSize(true);
      return;
    }
    if (addToCart(p.id, size)) {
      setJustAdded(true);
      setSize(null);
    }
  };

  return (
    <article className="product-card" onClick={() => onOpen(p.id)}>
      <div className="card-media">
        <ShoeArt
          style={p.style}
          color={p.color}
          material={p.material}
          winter={p.season === "winter"}
          plate={false}
          className="art"
        />
        <div className="media-badges">
          <DiscountBadge pct={p.discountPct} />
        </div>
        <button
          className={`fav-btn ${fav ? "on" : ""}`}
          aria-label={fav ? "ფავორიტებიდან ამოშლა" : "ფავორიტებში შენახვა"}
          aria-pressed={fav}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(p.id);
          }}
        >
          <IconHeart size={18} filled={fav} />
        </button>
        <button
          className={`card-add ${justAdded ? "added" : ""} ${needSize ? "warn" : ""} ${size !== null ? "ready" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            handleAdd();
          }}
          aria-live="polite"
        >
          {justAdded ? (
            <>
              <IconCheck size={15} /> დაემატა კალათაში
            </>
          ) : needSize ? (
            SIZE_REQUIRED_MSG
          ) : size !== null ? (
            `კალათაში დამატება · ${size}`
          ) : (
            "კალათაში დამატება"
          )}
        </button>
      </div>

      <div className="card-body">
        <span className="card-seller">
          <b>{s.name}</b>
          <StorePlace seller={s} />
        </span>
        <h3 className="card-title">{p.title}</h3>
        <Price value={p.price} old={p.oldPrice} />
        <div className={`card-sizes ${needSize ? "need" : ""}`} role="group" aria-label="ზომა">
          <span>ზომა</span>
          {p.sizes.map((z) => (
            <button
              key={z}
              className={size === z ? "on" : ""}
              aria-pressed={size === z}
              onClick={(e) => {
                e.stopPropagation();
                setSize(size === z ? null : z);
                setNeedSize(false);
              }}
            >
              {z}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
