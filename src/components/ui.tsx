"use client";

import { useEffect, type ReactNode } from "react";
import { formatPrice, sellerPlace } from "@/lib/labels";
import { sellerInitials } from "@/lib/sellers";
import type { Seller } from "@/lib/types";
import { IconGlobe, IconPin, IconStar, IconX } from "./icons";

/** Store address (or "მხოლოდ ონლაინ") shown beside a store name. */
export function StorePlace({ seller, className = "" }: { seller: Seller; className?: string }) {
  const online = seller.address === null;
  return (
    <span className={`store-place ${online ? "online" : ""} ${className}`} title={sellerPlace(seller)}>
      {online ? <IconGlobe size={12} /> : <IconPin size={12} />}
      <span>{sellerPlace(seller)}</span>
    </span>
  );
}

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  return (
    <span className="rating">
      <IconStar size={13} />
      {value.toFixed(1)}
      {reviews !== undefined && <span className="muted"> ({reviews.toLocaleString("ka-GE")})</span>}
    </span>
  );
}

export function SellerAvatar({ seller, size = 40 }: { seller: Seller; size?: number }) {
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        background: `hsl(${seller.hue} 22% 93%)`,
        color: `hsl(${seller.hue} 30% 28%)`,
      }}
      aria-hidden
    >
      {sellerInitials(seller.name)}
    </span>
  );
}

export function DiscountBadge({ pct }: { pct: number | null }) {
  if (!pct) return null;
  return <span className="badge badge-sale">−{pct}%</span>;
}

export function Price({ value, old, size = "md" }: { value: number; old?: number | null; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`price price-${size}`}>
      <strong>{formatPrice(value)}</strong>
      {old ? <s>{formatPrice(old)}</s> : null}
    </span>
  );
}

/** Accessible overlay used for modals and side drawers */
export function Overlay({
  open,
  onClose,
  children,
  variant = "modal",
  label,
  wide,
  narrow,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  variant?: "modal" | "drawer-right" | "drawer-left";
  label: string;
  wide?: boolean;
  narrow?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className={`overlay overlay-${variant}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`panel panel-${variant} ${wide ? "panel-wide" : ""} ${narrow ? "panel-narrow" : ""}`} role="dialog" aria-modal="true" aria-label={label}>
        <button className="icon-btn panel-close" onClick={onClose} aria-label="დახურვა">
          <IconX size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}
