"use client";

import { useEffect, useRef, useState } from "react";
import { firstName, initials, useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { IconHeart, IconLogout, IconPackage, IconUser } from "./icons";

interface Props {
  onLogin: () => void;
  onOrders: () => void;
  onFavorites: () => void;
}

export function AccountMenu({ onLogin, onOrders, onFavorites }: Props) {
  const { user, ready, logout, orders } = useAuth();
  const { notify } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Keep the header the same width while the session is being restored
  if (!ready) return <span className="account-slot" aria-hidden />;

  if (!user) {
    return (
      <button className="top-btn account-login" onClick={onLogin}>
        <IconUser size={20} />
        <span className="account-label">შესვლა</span>
      </button>
    );
  }

  const pick = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div className="account" ref={ref}>
      <button className="account-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <span className="avatar">{initials(user.name)}</span>
        <span className="account-label">{firstName(user.name)}</span>
      </button>
      {open && (
        <div className="account-menu" role="menu">
          <div className="am-head">
            <b>{user.name}</b>
            <span>{user.email}</span>
          </div>
          <button role="menuitem" onClick={pick(onOrders)}>
            <IconPackage size={17} /> ჩემი შეკვეთები
            {orders.length > 0 && <span className="count">{orders.length}</span>}
          </button>
          <button role="menuitem" onClick={pick(onFavorites)}>
            <IconHeart size={17} /> შენახული ფავორიტები
            {user.favorites.length > 0 && <span className="count">{user.favorites.length}</span>}
          </button>
          <button
            role="menuitem"
            className="am-logout"
            onClick={pick(() => {
              logout();
              notify("თქვენ გამოხვედით ანგარიშიდან");
            })}
          >
            <IconLogout size={17} /> გასვლა
          </button>
        </div>
      )}
    </div>
  );
}
