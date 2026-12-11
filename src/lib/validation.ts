import type { CardBrand } from "./types";

export const GEORGIAN_CITIES = [
  "თბილისი",
  "ბათუმი",
  "ქუთაისი",
  "რუსთავი",
  "ზუგდიდი",
  "გორი",
  "ფოთი",
  "ქობულეთი",
  "თელავი",
  "მცხეთა",
  "ზესტაფონი",
  "სამტრედია",
  "ახალციხე",
  "ოზურგეთი",
  "მარნეული",
];

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Keeps the 9 national digits of a Georgian number ("+995 555 12 34 56" → "555123456"). */
export function normalizePhone(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("995")) d = d.slice(3);
  return d.slice(0, 9);
}

/** Georgian numbers: 9 digits, mobile 5XX…, Tbilisi landline 32…, regional 3XX/4XX. */
export const isGeorgianPhone = (v: string) => /^[3-5]\d{8}$/.test(normalizePhone(v));

export function formatPhone(v: string) {
  const d = normalizePhone(v);
  if (!d) return "";
  const parts = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return `+995 ${parts.join(" ")}`;
}

// ───────────── Showcase payment ─────────────

/** Fixed, non-real card shown in checkout. Visitors never type card details. */
export const DEMO_CARD = {
  brand: "Visa" as CardBrand,
  masked: "4000 •••• •••• 0000",
  last4: "0000",
  holder: "DEMO CUSTOMER",
  expiry: "12/30",
};

export const DEMO_NOTICE =
  "სადემონსტრაციო რეჟიმი: საიტი საჩვენებელია — რეალური თანხა არ ჩამოგეჭრებათ და რეალური შეკვეთა არ იგზავნება.";
