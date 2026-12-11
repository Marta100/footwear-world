"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/labels";
import { SELLER_MAP } from "@/lib/sellers";
import type { Order } from "@/lib/types";
import { formatPhone } from "@/lib/validation";
import { IconLock, IconPackage } from "./icons";
import { ShoePhoto } from "./ShoePhoto";
import { Overlay } from "./ui";

interface Props {
  open: boolean;
  onClose: () => void;
  onRegister: () => void;
  onOpenProduct: (id: string) => void;
}

const MONTHS = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];

/** "11 დეკემბერი 2026, 20:52" — built by hand because not every browser ships Georgian locale data. */
export function formatDate(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
}

export const paymentLabel = (o: Order) =>
  o.payment.method === "card" ? `სადემონსტრაციო ბარათი •••• ${o.payment.last4} (სიმულაცია)` : "გადახდა კურიერთან (სიმულაცია)";

export function OrdersModal({ open, onClose, onRegister, onOpenProduct }: Props) {
  const { user, orders } = useAuth();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Overlay open={open} onClose={onClose} label="ჩემი შეკვეთები">
      <div className="orders">
        <span className="eyebrow">{user ? user.name : "სტუმარი"}</span>
        <h2>ჩემი შეკვეთები</h2>
        <p className="demo-banner" role="note">
          <IconLock size={15} /> ყველა შეკვეთა სადემონსტრაციოა: თანხა არ ჩამოჭრილა და ამანათი არ იგზავნება.
        </p>

        {!user && (
          <p className="orders-guest">
            ეს შეკვეთები ამ ბრაუზერშია შენახული.{" "}
            <button className="link-btn" onClick={onRegister}>
              დარეგისტრირდით
            </button>
            , რომ ისინი თქვენს ანგარიშზე გადავიდეს.
          </p>
        )}

        {orders.length === 0 ? (
          <div className="empty">
            <div className="empty-ico"><IconPackage size={28} /></div>
            <h3>შეკვეთები ჯერ არ გაქვთ</h3>
            <p>გაფორმებული შეკვეთები აქ გამოჩნდება.</p>
          </div>
        ) : (
          <ul className="order-list">
            {orders.map((o) => {
              const isOpen = expanded === o.id;
              const items = o.lines.reduce((n, l) => n + l.qty, 0);
              return (
                <li key={o.id} className={`order ${isOpen ? "open" : ""}`}>
                  <button className="order-head" onClick={() => setExpanded(isOpen ? null : o.id)} aria-expanded={isOpen}>
                    <div className="order-thumbs">
                      {o.lines.slice(0, 3).map((l) => (
                        <span key={`${l.productId}-${l.size}`} className="ot">
                          <ShoePhoto id={l.photo} alt="" sizes="56px" />
                        </span>
                      ))}
                    </div>
                    <div className="grow">
                      <b>სადემონსტრაციო შეკვეთა {o.id}</b>
                      <small>
                        {formatDate(o.createdAt)} · {items} წყვილი
                      </small>
                    </div>
                    <span className="order-status">სიმულაცია</span>
                    <b className="order-total">{formatPrice(o.total)}</b>
                  </button>
                  {isOpen && (
                    <div className="order-body">
                      <ul className="receipt-lines">
                        {o.lines.map((l) => (
                          <li key={`${l.productId}-${l.size}`}>
                            <button className="rl-title" onClick={() => onOpenProduct(l.productId)}>
                              {l.title}
                            </button>
                            <small>
                              {SELLER_MAP[l.sellerId]?.name} · ზომა {l.size} · {l.qty} ც.
                            </small>
                            <b>{formatPrice(l.price * l.qty)}</b>
                          </li>
                        ))}
                      </ul>
                      <dl className="summary">
                        <div><dt>პროდუქცია</dt><dd>{formatPrice(o.subtotal)}</dd></div>
                        <div><dt>მიწოდების საფასური</dt><dd>{o.deliveryFee ? formatPrice(o.deliveryFee) : "უფასო"}</dd></div>
                        <div className="total"><dt>სულ</dt><dd>{formatPrice(o.total)}</dd></div>
                      </dl>
                      <div className="order-meta">
                        <div>
                          <span>მიწოდება</span>
                          <p>
                            {o.delivery.name}, {formatPhone(o.delivery.phone)}
                            <br />
                            {o.delivery.city}, {o.delivery.address}
                          </p>
                        </div>
                        <div>
                          <span>გადახდა</span>
                          <p>{paymentLabel(o)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Overlay>
  );
}
