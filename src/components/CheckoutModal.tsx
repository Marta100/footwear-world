"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/lib/auth";
import { computeCart } from "@/lib/cart";
import { PRODUCT_MAP } from "@/lib/catalog";
import { formatPrice } from "@/lib/labels";
import { useStore } from "@/lib/store";
import type { DeliveryInfo, Order, PaymentMethod } from "@/lib/types";
import { DEMO_CARD, DEMO_NOTICE, GEORGIAN_CITIES, formatPhone, isGeorgianPhone, normalizePhone } from "@/lib/validation";
import { Field } from "./AuthModal";
import { IconArrow, IconCard, IconCash, IconCheck, IconLock, IconTruck } from "./icons";
import { formatDate, paymentLabel } from "./OrdersModal";
import { ShoePhoto } from "./ShoePhoto";
import { Overlay } from "./ui";

type Step = "delivery" | "payment" | "review" | "processing" | "done";

interface Props {
  open: boolean;
  onClose: () => void;
  onLogin: () => void;
  onOrders: () => void;
}

const STEPS: { key: Step; label: string }[] = [
  { key: "delivery", label: "მიწოდების დეტალები" },
  { key: "payment", label: "გადახდის მეთოდი" },
  { key: "review", label: "შეკვეთის შეჯამება" },
];

const newOrderId = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `FW-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export function CheckoutModal({ open, onClose, onLogin, onOrders }: Props) {
  const { user, addOrder } = useAuth();
  const { cart, clearCart } = useStore();
  const totals = useMemo(() => computeCart(cart), [cart]);

  const [step, setStep] = useState<Step>("delivery");
  const [delivery, setDelivery] = useState<DeliveryInfo>({ name: "", phone: "", city: "თბილისი", address: "", note: "" });
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placed, setPlaced] = useState<Order | null>(null);

  // Each time checkout opens: start over and auto-fill from the signed-in profile
  useEffect(() => {
    if (!open) return;
    setStep("delivery");
    setErrors({});
    setPlaced(null);
    if (user) {
      setDelivery((d) => ({ ...d, name: user.name, phone: formatPhone(user.phone), city: user.city, address: user.address }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user?.id]);

  const close = onClose;

  const clearError = (k: string) => setErrors((e) => (e[k] ? { ...e, [k]: "" } : e));
  const setD = (k: keyof DeliveryInfo) => (v: string) => {
    setDelivery((d) => ({ ...d, [k]: v }));
    clearError(k);
  };

  const submitDelivery = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (delivery.name.trim().split(/\s+/).length < 2) next.name = "მიუთითეთ მიმღების სახელი და გვარი";
    if (!isGeorgianPhone(delivery.phone)) next.phone = "ნომერი უნდა იყოს 9-ნიშნა, მაგ. 5XX XX XX XX";
    if (delivery.address.trim().length < 5) next.address = "მიუთითეთ ქუჩა, სახლი და ბინა";
    setErrors(next);
    if (!Object.keys(next).length) setStep("payment");
  };

  // No card details are ever typed in: the card option uses a fixed, non-real demo card.
  const submitPayment = (e: FormEvent) => {
    e.preventDefault();
    setStep("review");
  };

  const placeOrder = () => {
    setStep("processing");
    const order: Order = {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      lines: cart.map((l) => {
        const p = PRODUCT_MAP[l.productId];
        return { productId: p.id, title: p.title, sellerId: p.sellerId, size: l.size, qty: l.qty, price: p.price, photo: p.photos[0] };
      }),
      delivery: { ...delivery, phone: normalizePhone(delivery.phone), note: delivery.note.trim() },
      payment: method === "card" ? { method, brand: DEMO_CARD.brand, last4: DEMO_CARD.last4 } : { method },
      subtotal: totals.subtotal,
      deliveryFee: totals.delivery,
      savings: totals.savings,
      total: totals.total,
    };
    // Simulated payment authorisation — no money moves anywhere
    setTimeout(
      () => {
        addOrder(order);
        clearCart();
        setPlaced(order);
        setStep("done");
      },
      method === "card" ? 1800 : 900,
    );
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <Overlay open={open} onClose={step === "processing" ? () => {} : close} label="შეკვეთის გაფორმება" wide>
      <div className="checkout">
        {step === "done" && placed ? (
          <Receipt order={placed} guest={!user} onOrders={onOrders} onClose={close} onLogin={onLogin} />
        ) : (
          <>
            <header className="co-head">
              <span className="eyebrow">შეკვეთის გაფორმება და გადახდა</span>
              <p className="demo-banner" role="note">
                <IconLock size={15} /> {DEMO_NOTICE}
              </p>
              <ol className="co-steps">
                {STEPS.map((s, i) => (
                  <li key={s.key} className={i === stepIndex ? "on" : i < stepIndex || step === "processing" ? "done" : ""}>
                    <span>{i < stepIndex || step === "processing" ? <IconCheck size={13} /> : i + 1}</span>
                    {s.label}
                  </li>
                ))}
              </ol>
            </header>

            <div className="co-grid">
              <div className="co-main">
                {step === "delivery" && (
                  <form className="form" onSubmit={submitDelivery} noValidate>
                    <h3 className="co-title">მიწოდების დეტალები</h3>
                    {!user && (
                      <p className="co-guest">
                        აფორმებთ როგორც სტუმარი.{" "}
                        <button type="button" className="link-btn" onClick={onLogin}>
                          შედით ანგარიშზე
                        </button>
                        , რომ მონაცემები ავტომატურად შეივსოს.
                      </p>
                    )}
                    <Field label="მიმღების სახელი და გვარი" error={errors.name}>
                      <input autoComplete="name" value={delivery.name} onChange={(e) => setD("name")(e.target.value)} />
                    </Field>
                    <Field label="ტელეფონის ნომერი" error={errors.phone}>
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={delivery.phone}
                        onChange={(e) => setD("phone")(e.target.value)}
                        onBlur={() => isGeorgianPhone(delivery.phone) && setD("phone")(formatPhone(delivery.phone))}
                        placeholder="+995 5XX XX XX XX"
                      />
                    </Field>
                    <div className="form-row">
                      <Field label="ქალაქი">
                        <select className="select" value={delivery.city} onChange={(e) => setD("city")(e.target.value)}>
                          {GEORGIAN_CITIES.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="ქუჩა და ნომერი" error={errors.address} grow>
                        <input autoComplete="street-address" value={delivery.address} onChange={(e) => setD("address")(e.target.value)} placeholder="ქუჩა, სახლი, ბინა" />
                      </Field>
                    </div>
                    <Field label="კურიერის კომენტარი" hint="არასავალდებულო — მაგ. სადარბაზოს კოდი ან მისვლის დრო">
                      <textarea rows={3} value={delivery.note} onChange={(e) => setD("note")(e.target.value)} />
                    </Field>
                    <div className="co-actions">
                      <span />
                      <button className="btn btn-primary btn-lg" type="submit">
                        გაგრძელება <IconArrow size={16} />
                      </button>
                    </div>
                  </form>
                )}

                {step === "payment" && (
                  <form className="form" onSubmit={submitPayment} noValidate>
                    <h3 className="co-title">გადახდის მეთოდი</h3>
                    <div className="pay-options" role="radiogroup" aria-label="გადახდის მეთოდი">
                      <button type="button" role="radio" aria-checked={method === "card"} className={`pay-opt ${method === "card" ? "on" : ""}`} onClick={() => setMethod("card")}>
                        <IconCard size={22} />
                        <span>
                          <b>საბანკო ბარათით გადახდა</b>
                          <small>სადემონსტრაციო ბარათი</small>
                        </span>
                      </button>
                      <button type="button" role="radio" aria-checked={method === "cod"} className={`pay-opt ${method === "cod" ? "on" : ""}`} onClick={() => setMethod("cod")}>
                        <IconCash size={22} />
                        <span>
                          <b>გადახდა კურიერთან</b>
                          <small>სადემონსტრაციო — თანხა არ იკრიბება</small>
                        </span>
                      </button>
                    </div>

                    {method === "card" ? (
                      <>
                        <div className="card-preview brand-visa" aria-label="სადემონსტრაციო ბარათი">
                          <div className="cp-top">
                            <span className="cp-chip" />
                            <span className="cp-demo">DEMO</span>
                            <span className="cp-brand">{DEMO_CARD.brand}</span>
                          </div>
                          <div className="cp-number">{DEMO_CARD.masked}</div>
                          <div className="cp-bottom">
                            <span>{DEMO_CARD.holder}</span>
                            <span>{DEMO_CARD.expiry}</span>
                          </div>
                        </div>
                        <p className="co-secure">
                          <IconLock size={14} /> ბარათის მონაცემების შეყვანა არ არის საჭირო: გამოიყენება წინასწარ შევსებული, არარეალური სადემონსტრაციო ბარათი. გთხოვთ, საიტზე არასოდეს შეიყვანოთ რეალური ბარათის მონაცემები.
                        </p>
                      </>
                    ) : (
                      <p className="co-secure">
                        <IconTruck size={15} /> რეალურ მაღაზიაში აქ კურიერთან გადაიხდიდით. ამ საჩვენებელ საიტზე შეკვეთა არ იგზავნება და კურიერი არ მოვა.
                      </p>
                    )}

                    <div className="co-actions">
                      <button type="button" className="btn btn-text" onClick={() => setStep("delivery")}>
                        ← უკან
                      </button>
                      <button className="btn btn-primary btn-lg" type="submit">
                        გაგრძელება <IconArrow size={16} />
                      </button>
                    </div>
                  </form>
                )}

                {(step === "review" || step === "processing") && (
                  <div className="co-review">
                    <h3 className="co-title">შეკვეთის შეჯამება</h3>
                    <div className="review-block">
                      <div>
                        <span>მიწოდება</span>
                        <p>
                          {delivery.name}, {formatPhone(delivery.phone)}
                          <br />
                          {delivery.city}, {delivery.address}
                          {delivery.note.trim() && (
                            <>
                              <br />
                              <em>„{delivery.note.trim()}“</em>
                            </>
                          )}
                        </p>
                      </div>
                      {step === "review" && (
                        <button className="link-btn" onClick={() => setStep("delivery")}>
                          შეცვლა
                        </button>
                      )}
                    </div>
                    <div className="review-block">
                      <div>
                        <span>გადახდის მეთოდი</span>
                        <p>{method === "card" ? `სადემონსტრაციო ბარათი ${DEMO_CARD.masked}` : "გადახდა კურიერთან (სიმულაცია)"}</p>
                      </div>
                      {step === "review" && (
                        <button className="link-btn" onClick={() => setStep("payment")}>
                          შეცვლა
                        </button>
                      )}
                    </div>

                    {step === "processing" ? (
                      <div className="processing" role="status">
                        <span className="spinner" />
                        {method === "card" ? "სადემონსტრაციო გადახდის სიმულაცია… თანხა არ ჩამოიჭრება" : "სადემონსტრაციო შეკვეთა ფორმდება…"}
                      </div>
                    ) : (
                      <div className="co-actions">
                        <button className="btn btn-text" onClick={() => setStep("payment")}>
                          ← უკან
                        </button>
                        <button className="btn btn-primary btn-lg" onClick={placeOrder}>
                          {method === "card" ? `სადემონსტრაციო გადახდის სიმულაცია · ${formatPrice(totals.total)}` : "სადემონსტრაციო შეკვეთის დადასტურება"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <aside className="co-summary">
                <h3>შეკვეთა · {totals.items} წყვილი</h3>
                {totals.groups.map((g) => (
                  <div key={g.seller.id} className="cs-group">
                    <div className="cs-seller">
                      <b>{g.seller.name}</b>
                      <span>{g.delivery ? `მიწოდება ${formatPrice(g.delivery)}` : "უფასო მიწოდება"}</span>
                    </div>
                    {g.lines.map((l) => {
                      const p = PRODUCT_MAP[l.productId];
                      return (
                        <div key={`${l.productId}-${l.size}`} className="cs-line">
                          <span className="cs-thumb">
                            <ShoePhoto id={p.photos[0]} alt="" sizes="56px" />
                            {l.qty > 1 && <i>{l.qty}</i>}
                          </span>
                          <span className="grow">
                            {p.title}
                            <small>ზომა {l.size}</small>
                          </span>
                          <b>{formatPrice(p.price * l.qty)}</b>
                        </div>
                      );
                    })}
                  </div>
                ))}
                <dl className="summary">
                  <div><dt>პროდუქცია</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
                  <div><dt>მიწოდების საფასური</dt><dd>{totals.delivery ? formatPrice(totals.delivery) : "უფასო"}</dd></div>
                  {totals.savings > 0 && <div className="save"><dt>დანაზოგი ფასდაკლებით</dt><dd>−{formatPrice(totals.savings)}</dd></div>}
                  <div className="total"><dt>სულ გადასახდელი</dt><dd>{formatPrice(totals.total)}</dd></div>
                </dl>
              </aside>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

function Receipt({ order, guest, onOrders, onClose, onLogin }: { order: Order; guest: boolean; onOrders: () => void; onClose: () => void; onLogin: () => void }) {
  return (
    <div className="receipt">
      <div className="receipt-ok">
        <IconCheck size={28} />
      </div>
      <span className="demo-pill">სადემონსტრაციო შეკვეთა</span>
      <span className="eyebrow">შეკვეთა {order.id}</span>
      <h2>შეკვეთა წარმატებით გაფორმდა</h2>
      <p className="muted">{formatDate(order.createdAt)}</p>
      <p className="demo-banner" role="note">
        <IconLock size={15} /> {DEMO_NOTICE}
      </p>

      <ul className="receipt-lines">
        {order.lines.map((l) => (
          <li key={`${l.productId}-${l.size}`}>
            <span className="cs-thumb">
              <ShoePhoto id={l.photo} alt="" sizes="56px" />
            </span>
            <span className="grow">
              {l.title}
              <small>ზომა {l.size} · {l.qty} ც.</small>
            </span>
            <b>{formatPrice(l.price * l.qty)}</b>
          </li>
        ))}
      </ul>
      <dl className="summary">
        <div><dt>პროდუქცია</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        <div><dt>მიწოდების საფასური</dt><dd>{order.deliveryFee ? formatPrice(order.deliveryFee) : "უფასო"}</dd></div>
        <div className="total"><dt>{order.payment.method === "card" ? "გადახდილია (სიმულაცია)" : "კურიერთან (სიმულაცია)"}</dt><dd>{formatPrice(order.total)}</dd></div>
      </dl>
      <div className="order-meta">
        <div>
          <span>მიწოდება</span>
          <p>{order.delivery.name}<br />{order.delivery.city}, {order.delivery.address}</p>
        </div>
        <div>
          <span>გადახდა</span>
          <p>{paymentLabel(order)}</p>
        </div>
      </div>
      {guest && (
        <p className="co-guest">
          შეკვეთა ამ ბრაუზერშია შენახული.{" "}
          <button className="link-btn" onClick={onLogin}>
            შედით ან დარეგისტრირდით
          </button>
          , რომ ის თქვენს ანგარიშზე გადავიდეს.
        </p>
      )}
      <div className="co-actions">
        <button className="btn btn-outline btn-lg" onClick={onOrders}>
          ჩემი შეკვეთები
        </button>
        <button className="btn btn-primary btn-lg" onClick={onClose}>
          შოპინგის გაგრძელება
        </button>
      </div>
    </div>
  );
}
