"use client";

import { useMemo, useState, type ReactNode } from "react";
import { PRICE_BOUNDS, PRODUCTS } from "@/lib/catalog";
import { applyFilters, type FacetKey } from "@/lib/filters";
import {
  ADULT_SIZES,
  CATEGORY_LABEL,
  COLOR_LABEL,
  COLOR_SWATCH,
  KID_SIZES,
  LOCATION_GROUPS,
  LOCATION_LABEL,
  MATERIAL_LABEL,
  SEASON_LABEL,
} from "@/lib/labels";
import { SELLERS, SELLER_MAP } from "@/lib/sellers";
import type { Category, ColorKey, Filters, LocationKey, Material, Season } from "@/lib/types";

interface Props {
  filters: Filters;
  setFilters: (f: Filters) => void;
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Section({ title, children, defaultOpen = true, aside }: { title: string; children: ReactNode; defaultOpen?: boolean; aside?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`fsec ${open ? "open" : ""}`}>
      <button className="fsec-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{title}</span>
        {aside}
        <svg width="14" height="14" viewBox="0 0 24 24" className="chev" aria-hidden>
          <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && <div className="fsec-body">{children}</div>}
    </section>
  );
}

const PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: "20–50 ₾", min: 20, max: 50 },
  { label: "51–150 ₾", min: 51, max: 150 },
  { label: "150–300 ₾", min: 150, max: 300 },
  { label: "300 ₾+", min: 300, max: null },
];

export function FilterPanel({ filters: f, setFilters }: Props) {
  const set = (patch: Partial<Filters>) => setFilters({ ...f, ...patch });

  // Facet availability (never shown as numbers): used to grey out options with no matches
  const counts = useMemo(() => {
    const by = (skip: FacetKey) => applyFilters(PRODUCTS, f, skip);
    const tally = <K extends string | number>(items: ReturnType<typeof by>, keyOf: (p: (typeof PRODUCTS)[number]) => K | K[]) => {
      const m = new Map<K, number>();
      items.forEach((p) => {
        const k = keyOf(p);
        (Array.isArray(k) ? k : [k]).forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
      });
      return m;
    };
    return {
      locations: tally(by("locations"), (p) => SELLER_MAP[p.sellerId].location),
      materials: tally(by("materials"), (p) => p.material),
      sizes: tally(by("sizes"), (p) => p.sizes),
      colors: tally(by("colors"), (p) => p.color),
      seasons: tally(by("seasons"), (p) => p.season),
    };
  }, [f]);

  const lo = f.priceMin ?? PRICE_BOUNDS.min;
  const hi = f.priceMax ?? PRICE_BOUNDS.max;
  const pct = (v: number) => ((v - PRICE_BOUNDS.min) / (PRICE_BOUNDS.max - PRICE_BOUNDS.min)) * 100;

  return (
    <div className="filters">
      <Section title="აუდიტორია">
        <div className="seg">
          {(["all", "women", "men", "kids"] as (Category | "all")[]).map((c) => (
            <button key={c} className={f.category === c ? "on" : ""} onClick={() => set({ category: c })}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
      </Section>

      <Section title="ფასი (₾)">
        <div className="range">
          <div className="range-track">
            <div className="range-fill" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
          </div>
          <input
            type="range"
            min={PRICE_BOUNDS.min}
            max={PRICE_BOUNDS.max}
            value={lo}
            aria-label="მინიმალური ფასი"
            onChange={(e) => {
              const v = Math.min(Number(e.target.value), hi - 5);
              set({ priceMin: v <= PRICE_BOUNDS.min ? null : v });
            }}
          />
          <input
            type="range"
            min={PRICE_BOUNDS.min}
            max={PRICE_BOUNDS.max}
            value={hi}
            aria-label="მაქსიმალური ფასი"
            onChange={(e) => {
              const v = Math.max(Number(e.target.value), lo + 5);
              set({ priceMax: v >= PRICE_BOUNDS.max ? null : v });
            }}
          />
        </div>
        <div className="price-inputs">
          <label>
            <span>მინ.</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder={String(PRICE_BOUNDS.min)}
              value={f.priceMin ?? ""}
              onChange={(e) => set({ priceMin: e.target.value === "" ? null : Math.max(0, Number(e.target.value)) })}
            />
          </label>
          <span className="dash">–</span>
          <label>
            <span>მაქს.</span>
            <input
              type="number"
              inputMode="numeric"
              placeholder={String(PRICE_BOUNDS.max)}
              value={f.priceMax ?? ""}
              onChange={(e) => set({ priceMax: e.target.value === "" ? null : Math.max(0, Number(e.target.value)) })}
            />
          </label>
        </div>
        <div className="chips-row">
          {PRESETS.map((p) => {
            const on = f.priceMin === p.min && f.priceMax === p.max;
            return (
              <button key={p.label} className={`chip ${on ? "on" : ""}`} onClick={() => set(on ? { priceMin: null, priceMax: null } : { priceMin: p.min, priceMax: p.max })}>
                {p.label}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="მასალა">
        <CheckList
          options={(["natural", "synthetic", "suede", "textile"] as Material[]).map((m) => ({ value: m, label: MATERIAL_LABEL[m], count: counts.materials.get(m) ?? 0 }))}
          selected={f.materials}
          onToggle={(m) => set({ materials: toggle(f.materials, m) })}
        />
      </Section>

      <Section title="ზომა">
        {f.category !== "kids" && (
          <>
            <div className="size-label">ზრდასრული · 36–45</div>
            <SizeGrid sizes={ADULT_SIZES} f={f} counts={counts.sizes} onToggle={(z) => set({ sizes: toggle(f.sizes, z) })} />
          </>
        )}
        {(f.category === "all" || f.category === "kids") && (
          <>
            <div className="size-label">ბავშვის · 24–35</div>
            <SizeGrid sizes={KID_SIZES} f={f} counts={counts.sizes} onToggle={(z) => set({ sizes: toggle(f.sizes, z) })} />
          </>
        )}
      </Section>

      <Section title="ფერი">
        <div className="swatches">
          {(Object.keys(COLOR_LABEL) as ColorKey[]).map((c) => {
            const n = counts.colors.get(c) ?? 0;
            const on = f.colors.includes(c);
            return (
              <button
                key={c}
                className={`swatch ${on ? "on" : ""}`}
                disabled={n === 0 && !on}
                onClick={() => set({ colors: toggle(f.colors, c) })}
                title={COLOR_LABEL[c]}
              >
                <span style={{ background: COLOR_SWATCH[c] }} />
                <em>{COLOR_LABEL[c]}</em>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="სეზონი">
        <div className="chips-row">
          {(Object.keys(SEASON_LABEL) as Season[]).map((s) => (
            <button key={s} className={`chip ${f.seasons.includes(s) ? "on" : ""}`} onClick={() => set({ seasons: toggle(f.seasons, s) })}>
              {SEASON_LABEL[s]}
            </button>
          ))}
        </div>
      </Section>

      <Section title="მდებარეობა">
        {LOCATION_GROUPS.map((g) => (
          <div key={g.label} className="loc-group">
            <span className="loc-group-title">{g.label}</span>
            <CheckList
              options={g.keys.map((l: LocationKey) => ({ value: l, label: LOCATION_LABEL[l], count: counts.locations.get(l) ?? 0 }))}
              selected={f.locations}
              onToggle={(l) => set({ locations: toggle(f.locations, l) })}
            />
          </div>
        ))}
      </Section>

      <Section title="კონკრეტული მაღაზია" defaultOpen={false}>
        <select
          className="select"
          value=""
          onChange={(e) => e.target.value && set({ sellerIds: toggle(f.sellerIds, e.target.value) })}
        >
          <option value="">აირჩიეთ მაღაზია…</option>
          {SELLERS.map((s) => (
            <option key={s.id} value={s.id}>
              {f.sellerIds.includes(s.id) ? "✓ " : ""}
              {s.name} — {LOCATION_LABEL[s.location]}
            </option>
          ))}
        </select>
      </Section>

    </div>
  );
}

function CheckList<T extends string>({
  options,
  selected,
  onToggle,
}: {
  options: { value: T; label: string; count: number }[];
  selected: T[];
  onToggle: (v: T) => void;
}) {
  return (
    <ul className="checklist">
      {options.map((o) => (
        <li key={o.value}>
          <label className={o.count === 0 && !selected.includes(o.value) ? "dim" : ""}>
            <input type="checkbox" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
            <span className="box" aria-hidden />
            <span className="cl-label">{o.label}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function SizeGrid({ sizes, f, counts, onToggle }: { sizes: number[]; f: Filters; counts: Map<number, number>; onToggle: (z: number) => void }) {
  return (
    <div className="size-grid">
      {sizes.map((z) => {
        const n = counts.get(z) ?? 0;
        const on = f.sizes.includes(z);
        return (
          <button key={z} className={`size ${on ? "on" : ""}`} disabled={n === 0 && !on} onClick={() => onToggle(z)}>
            {z}
          </button>
        );
      })}
    </div>
  );
}
