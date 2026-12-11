"use client";

import { useMemo } from "react";
import { computeCart } from "@/lib/cart";
import { PRODUCT_MAP } from "@/lib/catalog";
import { MATERIAL_LABEL, formatPrice } from "@/lib/labels";
import { SELLER_MAP } from "@/lib/sellers";
import { useStore } from "@/lib/store";
import { IconArrow, IconBag, IconHeart, IconMinus, IconPlus, IconTrash } from "./icons";
import { ShoePhoto } from "./ShoePhoto";
import { DiscountBadge, Overlay, SellerAvatar } from "./ui";

interface Props {
  open: "cart" | "favorites" | null;
  setOpen: (v: "cart" | "favorites" | null) => void;
  onOpenProduct: (id: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, setOpen, onOpenProduct, onCheckout }: Props) {
  const { cart, favorites, setQty, removeFromCart, clearCart, toggleFavorite, inCart, cartCount } = useStore();
  const { groups, subtotal, delivery, savings, total } = useMemo(() => computeCart(cart), [cart]);
  const close = () => setOpen(null);

  return (
    <Overlay open={open !== null} onClose={close} variant="drawer-right" label="კალათა და ფავორიტები">
      <div className="drawer">
        <div className="drawer-head">
          <h2>{open === "favorites" ? "შენახული ფავორიტები" : "კალათა"}</h2>
          <div className="tabs tabs-full">
            <button className={open === "cart" ? "on" : ""} onClick={() => setOpen("cart")}>
              <IconBag size={16} /> კალათა <span className="count">{cartCount}</span>
            </button>
            <button className={open === "favorites" ? "on" : ""} onClick={() => setOpen("favorites")}>
              <IconHeart size={16} /> შენახული ფავორიტები <span className="count">{favorites.length}</span>
            </button>
          </div>
        </div>

        {open === "cart" && (
          <>
            <div className="drawer-body">
              {groups.length === 0 ? (
                <div className="empty">
                  <div className="empty-ico"><IconBag size={28} /></div>
                  <h3>კალათა ცარიელია</h3>
                  <p>აირჩიეთ ზომა ბარათზე ან დეტალურ ხედში და დაამატეთ კალათაში.</p>
                </div>
              ) : (
                groups.map((g) => (
                  <section key={g.seller.id} className="cart-group">
                    <header>
                      <SellerAvatar seller={g.seller} size={28} />
                      <b className="grow">{g.seller.name}</b>
                    </header>
                    {g.lines.map((l) => {
                      const p = PRODUCT_MAP[l.productId];
                      return (
                        <div key={`${l.productId}-${l.size}`} className="cart-line">
                          <button className="cl-thumb" onClick={() => onOpenProduct(p.id)} aria-label={p.title}>
                            <ShoePhoto id={p.photos[0]} alt="" sizes="92px" />
                          </button>
                          <div className="grow">
                            <button className="cl-title" onClick={() => onOpenProduct(p.id)}>{p.title}</button>
                            <small className="muted">
                              {MATERIAL_LABEL[p.material]} · <span className="cl-size">ზომა {l.size}</span>
                            </small>
                            <div className="cl-row">
                              <div className="qty qty-sm">
                                <button onClick={() => setQty(p.id, l.size, l.qty - 1)} aria-label="შემცირება"><IconMinus size={14} /></button>
                                <span>{l.qty}</span>
                                <button onClick={() => setQty(p.id, l.size, l.qty + 1)} aria-label="გაზრდა"><IconPlus size={14} /></button>
                              </div>
                              <b>{formatPrice(p.price * l.qty)}</b>
                            </div>
                          </div>
                          <button className="icon-btn" onClick={() => removeFromCart(p.id, l.size)} aria-label="წაშლა">
                            <IconTrash size={16} />
                          </button>
                        </div>
                      );
                    })}
                    <footer>
                      <span>ქვეჯამი {formatPrice(g.subtotal)}</span>
                      <span>{g.delivery ? `მიტანა ${formatPrice(g.delivery)}` : "მიტანა უფასოა"}</span>
                      {g.toFree > 0 && <em>უფასო მიტანამდე დარჩა {formatPrice(g.toFree)}</em>}
                    </footer>
                  </section>
                ))
              )}
            </div>
            {groups.length > 0 && (
              <div className="drawer-foot">
                <dl className="summary">
                  <div><dt>პროდუქცია</dt><dd>{formatPrice(subtotal)}</dd></div>
                  <div><dt>მიწოდების საფასური ({groups.length} მაღაზია)</dt><dd>{delivery ? formatPrice(delivery) : "უფასო"}</dd></div>
                  {savings > 0 && <div className="save"><dt>დანაზოგი ფასდაკლებით</dt><dd>−{formatPrice(savings)}</dd></div>}
                  <div className="total"><dt>სულ</dt><dd>{formatPrice(total)}</dd></div>
                </dl>
                <p className="demo-note">ⓘ საჩვენებელი საიტი: რეალური თანხა არ ჩამოიჭრება. მიწოდება მაღაზიების მიხედვით ითვლება, რადგან თითოეული მაღაზია ამანათს ცალკე აგზავნის.</p>
                <div className="foot-actions">
                  <button className="btn btn-ghost" onClick={clearCart}>გასუფთავება</button>
                  <button className="btn btn-primary btn-lg grow" onClick={onCheckout}>
                    შეკვეთის გაფორმება <IconArrow size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {open === "favorites" && (
          <div className="drawer-body">
            {favorites.length === 0 ? (
              <div className="empty">
                <div className="empty-ico"><IconHeart size={28} /></div>
                <h3>ფავორიტები ჯერ არ გაქვთ</h3>
                <p>დააჭირეთ გულის ღილაკს ნებისმიერ ბარათზე, რომ მოგვიანებით დაუბრუნდეთ.</p>
              </div>
            ) : (
              favorites.map((id) => {
                const p = PRODUCT_MAP[id];
                const s = SELLER_MAP[p.sellerId];
                return (
                  <div key={id} className="fav-line">
                    <button className="cl-thumb" onClick={() => onOpenProduct(p.id)} aria-label={p.title}>
                      <ShoePhoto id={p.photos[0]} alt="" sizes="92px" />
                    </button>
                    <div className="grow">
                      <button className="cl-title" onClick={() => onOpenProduct(p.id)}>{p.title}</button>
                      <small className="muted">{s.name}</small>
                      <div className="cl-row">
                        <span className="fav-price"><b>{formatPrice(p.price)}</b> {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>} <DiscountBadge pct={p.discountPct} /></span>
                      </div>
                      <div className="cl-row">
                        <button
                          className={`btn btn-sm ${inCart(id) ? "btn-soft" : "btn-primary"}`}
                          onClick={() => onOpenProduct(id)}
                        >
                          <IconBag size={14} /> {inCart(id) ? "კალათაშია · სხვა ზომა" : "ზომის არჩევა"}
                        </button>
                      </div>
                    </div>
                    <button className="icon-btn" onClick={() => toggleFavorite(id)} aria-label="ამოშლა">
                      <IconTrash size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </Overlay>
  );
}
