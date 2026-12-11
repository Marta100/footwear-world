"use client";

/**
 * Demo authentication — everything lives in this browser's localStorage, there is no server.
 * Passwords are never stored in plain text: each account keeps a random salt and a SHA-256 hash.
 * This is fine for a showcase but is NOT real security; a production shop needs a backend.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PRODUCT_MAP } from "./catalog";
import type { Order, UserProfile } from "./types";
import { normalizePhone } from "./validation";

interface StoredUser extends UserProfile {
  salt: string;
  passwordHash: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  password: string;
}

type Result = { ok: true } | { ok: false; error: string };

interface AuthValue {
  user: UserProfile | null;
  ready: boolean;
  register: (input: RegisterInput) => Promise<Result>;
  login: (email: string, password: string) => Promise<Result>;
  demoLogin: () => Promise<void>;
  logout: () => void;
  setFavorites: (ids: string[]) => void;
  /** Orders of the signed-in user, or of this browser's guest checkouts */
  orders: Order[];
  addOrder: (order: Order) => void;
}

const USERS_KEY = "fw-users-v1";
const SESSION_KEY = "fw-session-v1";
const GUEST_ORDERS_KEY = "fw-guest-orders-v1";

export const DEMO_ACCOUNT = { email: "demo@footwear.ge", password: "demo2026" };

const AuthContext = createContext<AuthValue | null>(null);

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const randomHex = (bytes = 16) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Insecure-context fallback (plain http on a LAN address): FNV-1a, demo only
  let h = 0x811c9dc5;
  for (const b of data) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return `fnv-${h.toString(16)}`;
}

const toProfile = ({ salt: _s, passwordHash: _h, ...profile }: StoredUser): UserProfile => profile;

const validIds = (ids: string[]) => ids.filter((id) => PRODUCT_MAP[id]);

async function makeUser(input: RegisterInput, extra?: Partial<UserProfile>): Promise<StoredUser> {
  const salt = randomHex();
  return {
    id: `u-${randomHex(6)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: normalizePhone(input.phone),
    city: input.city,
    address: input.address.trim(),
    createdAt: new Date().toISOString(),
    favorites: [],
    orders: [],
    ...extra,
    salt,
    passwordHash: await hashPassword(input.password, salt),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [guestOrders, setGuestOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);

  // Restore after mount so server and client markup match
  useEffect(() => {
    const stored = readJSON<StoredUser[]>(USERS_KEY, []).map((u) => ({ ...u, favorites: validIds(u.favorites ?? []) }));
    const session = readJSON<string | null>(SESSION_KEY, null);
    setUsers(stored);
    setSessionId(stored.some((u) => u.id === session) ? session : null);
    setGuestOrders(readJSON<Order[]>(GUEST_ORDERS_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionId));
    localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(guestOrders));
  }, [users, sessionId, guestOrders, ready]);

  const current = users.find((u) => u.id === sessionId) ?? null;

  const patchCurrent = useCallback(
    (patch: (u: StoredUser) => Partial<StoredUser>) => {
      setUsers((list) => list.map((u) => (u.id === sessionId ? { ...u, ...patch(u) } : u)));
    },
    [sessionId],
  );

  /** Guest checkouts made in this browser move into the account on sign-in. */
  const signIn = useCallback(
    (id: string) => {
      setSessionId(id);
      if (guestOrders.length) {
        setUsers((list) => list.map((u) => (u.id === id ? { ...u, orders: [...guestOrders, ...u.orders] } : u)));
        setGuestOrders([]);
      }
    },
    [guestOrders],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<Result> => {
      const email = input.email.trim().toLowerCase();
      if (users.some((u) => u.email === email)) return { ok: false, error: "ამ ელ-ფოსტით ანგარიში უკვე არსებობს" };
      const user = await makeUser(input);
      setUsers((list) => [...list, user]);
      signIn(user.id);
      return { ok: true };
    },
    [users, signIn],
  );

  const login = useCallback(
    async (email: string, password: string): Promise<Result> => {
      const user = users.find((u) => u.email === email.trim().toLowerCase());
      if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
        return { ok: false, error: "ელ-ფოსტა ან პაროლი არასწორია" };
      }
      signIn(user.id);
      return { ok: true };
    },
    [users, signIn],
  );

  const demoLogin = useCallback(async () => {
    const existing = users.find((u) => u.email === DEMO_ACCOUNT.email);
    if (existing) return signIn(existing.id);
    const demo = await makeUser(
      {
        name: "ნინო ბერიძე",
        email: DEMO_ACCOUNT.email,
        // Placeholder number for the showcase account — not a real subscriber
        phone: "500000000",
        city: "თბილისი",
        address: "ი. ჭავჭავაძის გამზ. 12, ბ. 8",
        password: DEMO_ACCOUNT.password,
      },
      { favorites: ["p001", "p014", "p037"].filter((id) => PRODUCT_MAP[id]) },
    );
    setUsers((list) => [...list, demo]);
    signIn(demo.id);
  }, [users, signIn]);

  const logout = useCallback(() => setSessionId(null), []);

  const setFavorites = useCallback((ids: string[]) => patchCurrent(() => ({ favorites: ids })), [patchCurrent]);

  const addOrder = useCallback(
    (order: Order) => {
      if (sessionId) patchCurrent((u) => ({ orders: [order, ...u.orders] }));
      else setGuestOrders((o) => [order, ...o]);
    },
    [sessionId, patchCurrent],
  );

  const value = useMemo<AuthValue>(
    () => ({
      user: current ? toProfile(current) : null,
      ready,
      register,
      login,
      demoLogin,
      logout,
      setFavorites,
      orders: current ? current.orders : guestOrders,
      addOrder,
    }),
    [current, ready, register, login, demoLogin, logout, setFavorites, guestOrders, addOrder],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
