import { SELLERS, SELLER_MAP } from "./sellers";
import { MATERIAL_LABEL, deliveryLabel, isMarket } from "./labels";
import { photoPool } from "./photos";
import type { Category, ColorKey, Highlight, Material, Product, Season, Seller, ShoeModel, ShoeStyle } from "./types";

/* ───────────────────────── Seeded RNG (deterministic → no hydration mismatch) ───────────────────────── */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261211);
const between = (min: number, max: number) => min + rng() * (max - min);
const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];

/* ───────────────────────── Shared base models (~5 sellers each) ───────────────────────── */

interface ModelDef extends ShoeModel {
  base: number;
  listings: { sellerId: string; material: Material }[];
}

const MODEL_DEFS: ModelDef[] = [
  {
    id: "m-classic-sneaker",
    name: "თეთრი ტყავის სნიკერი „კლასიკი“",
    category: "women",
    style: "sneaker",
    color: "white",
    season: "all",
    base: 240,
    description: "მინიმალისტური თეთრი სნიკერი, რომელიც ყველაფერს უხდება — ჯინსიდან კაბამდე.",
    listings: [
      { sellerId: "h2", material: "natural" },
      { sellerId: "h4", material: "natural" },
      { sellerId: "h6", material: "natural" },
      { sellerId: "l1", material: "natural" },
      { sellerId: "l4", material: "synthetic" },
    ],
  },
  {
    id: "m-london-chelsea",
    name: "ქალის ჩელსის ბოტი „ლონდონი“",
    category: "women",
    style: "chelsea",
    color: "black",
    season: "demi",
    base: 320,
    description: "კლასიკური ჩელსი ელასტიური გვერდებით — შემოდგომის უცვლელი ფავორიტი.",
    listings: [
      { sellerId: "h1", material: "natural" },
      { sellerId: "h3", material: "natural" },
      { sellerId: "h5", material: "suede" },
      { sellerId: "l3", material: "synthetic" },
      { sellerId: "l10", material: "synthetic" },
    ],
  },
  {
    id: "m-paris-ballet",
    name: "ბალეტკა „პარიზი“",
    category: "women",
    style: "ballet",
    color: "cream",
    season: "summer",
    base: 190,
    description: "მსუბუქი ბალეტკა რბილი ქუსლის საყრდენით — ქალაქში მთელი დღის სასიარულოდ.",
    listings: [
      { sellerId: "h1", material: "natural" },
      { sellerId: "h5", material: "natural" },
      { sellerId: "h9", material: "natural" },
      { sellerId: "l2", material: "synthetic" },
      { sellerId: "l8", material: "synthetic" },
    ],
  },
  {
    id: "m-alpine-boot",
    name: "ქალის ზამთრის ბოტი „ალპი“",
    category: "women",
    style: "winter",
    color: "brown",
    season: "winter",
    base: 380,
    description: "თბილი ბოტი ბეწვის სარჩულით და ცურვის საწინააღმდეგო ძირით.",
    listings: [
      { sellerId: "h3", material: "natural" },
      { sellerId: "h8", material: "natural" },
      { sellerId: "h10", material: "suede" },
      { sellerId: "l9", material: "synthetic" },
      { sellerId: "l4", material: "synthetic" },
    ],
  },
  {
    id: "m-batumi-sandal",
    name: "ზაფხულის სანდალი „ბათუმი“",
    category: "women",
    style: "sandal",
    color: "beige",
    season: "summer",
    base: 170,
    description: "ღია სანდალი რბილი ღვედებით — ზღვისპირა სეზონისთვის.",
    listings: [
      { sellerId: "h5", material: "natural" },
      { sellerId: "h9", material: "natural" },
      { sellerId: "l5", material: "synthetic" },
      { sellerId: "l7", material: "natural" },
      { sellerId: "l10", material: "synthetic" },
    ],
  },
  {
    id: "m-venice-loafer",
    name: "ლოფერი „ვენეცია“",
    category: "men",
    style: "loafer",
    color: "brown",
    season: "demi",
    base: 330,
    description: "ელეგანტური ლოფერი პენი-ღვედით — ოფისიდან საღამოს შეხვედრამდე.",
    listings: [
      { sellerId: "h1", material: "natural" },
      { sellerId: "h2", material: "suede" },
      { sellerId: "h8", material: "natural" },
      { sellerId: "l1", material: "synthetic" },
      { sellerId: "l4", material: "synthetic" },
    ],
  },
  {
    id: "m-oxford-street-chelsea",
    name: "მამაკაცის ჩელსის ბოტი „ოქსფორდ-სტრიტი“",
    category: "men",
    style: "chelsea",
    color: "black",
    season: "demi",
    base: 360,
    description: "მკაცრი სილუეტი, მყარი ძირი და ელასტიური ჩასაცმელი პანელები.",
    listings: [
      { sellerId: "h2", material: "natural" },
      { sellerId: "h8", material: "natural" },
      { sellerId: "h10", material: "natural" },
      { sellerId: "l3", material: "synthetic" },
      { sellerId: "l9", material: "natural" },
    ],
  },
  {
    id: "m-aero-run",
    name: "სარბენი კედი „აერო რან“",
    category: "men",
    style: "runner",
    color: "gray",
    season: "all",
    base: 280,
    description: "ამორტიზებული შუა ძირი და სუნთქვადი ბადე — ყოველდღიური სირბილისთვის.",
    listings: [
      { sellerId: "h4", material: "textile" },
      { sellerId: "h6", material: "textile" },
      { sellerId: "h9", material: "textile" },
      { sellerId: "l5", material: "synthetic" },
      { sellerId: "l10", material: "textile" },
    ],
  },
  {
    id: "m-diplomat-oxford",
    name: "კლასიკური ოქსფორდი „დიპლომატი“",
    category: "men",
    style: "oxford",
    color: "black",
    season: "all",
    base: 340,
    description: "ფორმალური ოქსფორდი დახურული თასმებით — ქორწილისა და საქმიანი შეხვედრისთვის.",
    listings: [
      { sellerId: "h1", material: "natural" },
      { sellerId: "h3", material: "natural" },
      { sellerId: "l2", material: "synthetic" },
      { sellerId: "l7", material: "synthetic" },
      { sellerId: "l8", material: "synthetic" },
    ],
  },
  {
    id: "m-kids-velcro",
    name: "ბავშვის ლიპუჩიანი კედი „ბუმბერაზი“",
    category: "kids",
    style: "velcro",
    color: "blue",
    season: "all",
    base: 140,
    description: "მარტივად ჩასაცმელი ლიპუჩებით — ბაღისა და სკოლისთვის.",
    listings: [
      { sellerId: "h7", material: "natural" },
      { sellerId: "h6", material: "textile" },
      { sellerId: "l6", material: "synthetic" },
      { sellerId: "l7", material: "synthetic" },
      { sellerId: "l1", material: "synthetic" },
    ],
  },
  {
    id: "m-kids-snow",
    name: "ბავშვის ზამთრის ჩექმა „თოვლის ბაჭია“",
    category: "kids",
    style: "winter",
    color: "red",
    season: "winter",
    base: 180,
    description: "წყალგაუმტარი ზამთრის ჩექმა თბილი სარჩულით — თოვლში სათამაშოდ.",
    listings: [
      { sellerId: "h7", material: "natural" },
      { sellerId: "h3", material: "natural" },
      { sellerId: "l6", material: "synthetic" },
      { sellerId: "l9", material: "synthetic" },
      { sellerId: "l3", material: "synthetic" },
    ],
  },
  {
    id: "m-kids-sandal",
    name: "ბავშვის სანდალი „ზღვისპირა“",
    category: "kids",
    style: "sandal",
    color: "blue",
    season: "summer",
    base: 120,
    description: "დახურული ცხვირით და ორი ლიპუჩით — უსაფრთხო ზაფხულის თამაშებისთვის.",
    listings: [
      { sellerId: "h7", material: "natural" },
      { sellerId: "h4", material: "natural" },
      { sellerId: "l6", material: "synthetic" },
      { sellerId: "l2", material: "synthetic" },
      { sellerId: "l5", material: "synthetic" },
    ],
  },
];

/* ───────────────────────── One-off listings (40) ───────────────────────── */

type UniqueDef = [string, Category, ShoeStyle, ColorKey, Material, Season, number];

const UNIQUE_DEFS: UniqueDef[] = [
  // women
  ["ქუსლიანი ტუფლი „ვერსალი“", "women", "pump", "black", "natural", "all", 260],
  ["ლაკის ტუფლი „მეჯლისი“", "women", "pump", "red", "synthetic", "all", 180],
  ["ნახევარჩექმა ბლოკ-ქუსლით „ტიფლისი“", "women", "ankle", "brown", "natural", "demi", 290],
  ["ზამშის ნახევარჩექმა „მთაწმინდა“", "women", "ankle", "beige", "suede", "demi", 270],
  ["ესპადრილი „ბულვარი“", "women", "espadrille", "cream", "textile", "summer", 120],
  ["ბალეტკა „ბალერინა“", "women", "ballet", "pink", "natural", "summer", 150],
  ["სპორტული სნიკერი „ურბანა“", "women", "sneaker", "pink", "synthetic", "demi", 160],
  ["ქალის სარბენი კედი „ლაითი“", "women", "runner", "gray", "textile", "all", 200],
  ["ზამთრის ჩექმა „ყაზბეგი“", "women", "winter", "black", "natural", "winter", 340],
  ["ქალის ლოფერი „სორბონა“", "women", "loafer", "black", "natural", "demi", 230],
  ["სანდალი პლატფორმაზე „სანაპირო“", "women", "sandal", "white", "synthetic", "summer", 110],
  ["ზამშის ჩელსი „ოქროს შემოდგომა“", "women", "chelsea", "beige", "suede", "demi", 280],
  ["ქალის ოქსფორდი „ლექცია“", "women", "oxford", "brown", "natural", "demi", 240],
  ["კრემისფერი სნიკერი „ვანილი“", "women", "sneaker", "cream", "natural", "all", 210],
  // men
  ["მამაკაცის სნიკერი „სტადიონი“", "men", "sneaker", "black", "synthetic", "all", 170],
  ["სარბენი კედი „მარათონი“", "men", "runner", "blue", "textile", "all", 260],
  ["ზამთრის ბოტი „გუდაური“", "men", "winter", "brown", "natural", "winter", 360],
  ["მამაკაცის ესპადრილი „რივიერა“", "men", "espadrille", "blue", "textile", "summer", 110],
  ["ზამშის ლოფერი „ტოსკანა“", "men", "loafer", "blue", "suede", "demi", 270],
  ["ოქსფორდი „ბიზნეს-კლასი“", "men", "oxford", "brown", "natural", "all", 310],
  ["ზამშის ჩელსი „ოქტომბერი“", "men", "chelsea", "brown", "suede", "demi", 300],
  ["მამაკაცის სანდალი „ტრეკი“", "men", "sandal", "black", "synthetic", "summer", 120],
  ["სალაშქრო ბოტი „თუშეთი“", "men", "winter", "green", "natural", "demi", 320],
  ["თეთრი სნიკერი „მინიმალი“", "men", "sneaker", "white", "natural", "all", 250],
  ["ზამშის სნიკერი „ნაცრისფერი ქალაქი“", "men", "sneaker", "gray", "suede", "demi", 220],
  ["სარბენი კედი „ტრეილ-რანი“", "men", "runner", "green", "textile", "demi", 240],
  ["ლოფერი „კლასიკო“", "men", "loafer", "black", "natural", "all", 280],
  // kids
  ["ბავშვის სნიკერი „ვარსკვლავი“", "kids", "sneaker", "white", "synthetic", "all", 90],
  ["ბავშვის ლიპუჩიანი კედი „დინო“", "kids", "velcro", "green", "synthetic", "demi", 80],
  ["გოგონას ბალეტკა „პრინცესა“", "kids", "ballet", "pink", "synthetic", "summer", 70],
  ["ბავშვის სარბენი „სწრაფი ფეხი“", "kids", "runner", "blue", "textile", "all", 100],
  ["ბავშვის ზამთრის ბოტი „პინგვინი“", "kids", "winter", "blue", "synthetic", "winter", 120],
  ["ბავშვის ჩელსი „პატარა ჯენტლმენი“", "kids", "chelsea", "brown", "natural", "demi", 130],
  ["ბავშვის ესპადრილი „ზღვა“", "kids", "espadrille", "blue", "textile", "summer", 60],
  ["სკოლის ტუფლი „პირველკლასელი“", "kids", "oxford", "black", "natural", "all", 120],
  ["ბავშვის სანდალი „მზიური“", "kids", "sandal", "red", "synthetic", "summer", 55],
  ["ბავშვის ლიპუჩიანი „ბუშტი“", "kids", "velcro", "pink", "synthetic", "all", 85],
  ["ბავშვის ზამთრის ჩექმა „ბაკურიანი“", "kids", "winter", "gray", "natural", "winter", 150],
  ["მოზარდის სნიკერი „სკეიტი“", "kids", "sneaker", "black", "suede", "demi", 110],
  ["ბავშვის ლოფერი „ბაღი“", "kids", "loafer", "beige", "suede", "demi", 95],
];

/* ───────────────────────── Generators ───────────────────────── */

const SIZE_RANGE: Record<Category, [number, number]> = {
  women: [35, 41],
  men: [39, 46],
  kids: [24, 35],
};

function makeSizes(category: Category): number[] {
  const [lo, hi] = SIZE_RANGE[category];
  const span = category === "kids" ? Math.round(between(5, 9)) : Math.round(between(4, 6));
  const start = Math.round(between(lo, Math.max(lo, hi - span)));
  const sizes: number[] = [];
  for (let s = start; s <= Math.min(hi, start + span); s++) sizes.push(s);
  // a few sizes sold out
  if (sizes.length > 4 && rng() < 0.45) sizes.splice(1 + Math.floor(rng() * (sizes.length - 2)), 1);
  return sizes.filter((s) => (category === "kids" ? s >= 24 && s <= 35 : s >= 36 && s <= 45));
}

function priceFor(base: number, seller: Seller, material: Material): number {
  let p = seller.tier === "high" ? base * between(0.88, 1.32) : base * between(0.34, 0.58);
  if (seller.tier === "low" && (material === "natural" || material === "suede")) p *= 1.22;
  if (seller.tier === "high" && material === "synthetic") p *= 0.85;
  if (seller.id === "h8") p *= 1.12; // hand-made premium
  return Math.round(p);
}

function priorityFor(seller: Seller, material: Material): string {
  if (seller.id === "h8") return "ხელნაკეთი ხარისხი და ინდივიდუალური მორგება";
  if (seller.id === "h6") return "სპორტული ფიტინგი და სირბილის ანალიზი";
  if (seller.id === "h7") return "ორთოპედიული კომფორტი და ზომის გარანტია";
  if (seller.tier === "high") {
    if (seller.location === "online") return "სწრაფი მიტანა და ორიგინალობის გარანტია";
    if (material === "natural") return "ნატურალური ტყავი და მოზომება მაღაზიაში";
    if (material === "suede") return "პრემიუმ ზამში და ხანგრძლივი გაცვლა";
    return "ბრენდული ხარისხი და ოფიციალური გარანტია";
  }
  if (material === "natural" || material === "suede") return "ნატურალური მასალა და მარტივი შეკვეთა";
  if (isMarket(seller)) return "მოზომება ბაზრობაზე და ცოცხალი ვაჭრობა";
  if (seller.location === "online") return "სწრაფი შეკვეთა და მიტანა კარამდე";
  return "მოზომება მაღაზიაში და ოჯახური სერვისი";
}

function highlightsFor(seller: Seller, material: Material): Highlight[] {
  const h: Highlight[] = [];
  h.push({
    text: MATERIAL_LABEL[material],
    good: material === "natural" || material === "suede" || material === "textile",
  });
  h.push(
    seller.tryOn
      ? {
          text: isMarket(seller) ? "მოზომება ბაზრობაზე" : "მოზომება მაღაზიაში",
          good: true,
        }
      : { text: "მოზომება ვერ მოხერხდება — ზომის ცხრილით", good: false },
  );
  h.push({
    text: seller.exchangeDays >= 14 ? `გაცვლა ${seller.exchangeDays} დღე` : `გაცვლა მხოლოდ ${seller.exchangeDays} დღე`,
    good: seller.exchangeDays >= 14,
  });
  h.push(
    seller.warrantyMonths > 0
      ? { text: `გარანტია ${seller.warrantyMonths} თვე`, good: seller.warrantyMonths >= 6 }
      : { text: "გარანტიის გარეშე", good: false },
  );
  h.push({ text: `მიტანა ${deliveryLabel(seller.deliveryDays)}`, good: seller.deliveryDays <= 1 });
  return h;
}


/* ───────────────────────── Build catalog ───────────────────────── */

function buildCatalog(): { products: Product[]; models: ShoeModel[] } {
  const products: Product[] = [];
  const counts: Record<string, number> = Object.fromEntries(SELLERS.map((s) => [s.id, 0]));

  for (const m of MODEL_DEFS) {
    for (const l of m.listings) {
      const seller = SELLER_MAP[l.sellerId];
      const price = priceFor(m.base, seller, l.material);
      counts[seller.id]++;
      products.push({
        id: "",
        modelId: m.id,
        title: m.name,
        category: m.category,
        style: m.style,
        color: m.color,
        material: l.material,
        season: m.season,
        sizes: makeSizes(m.category),
        price,
        oldPrice: null,
        discountPct: null,
        sellerId: seller.id,
        priority: priorityFor(seller, l.material),
        highlights: highlightsFor(seller, l.material),
        stock: Math.round(between(1, 24)),
        popularity: Math.round(between(40, 100)),
        photos: ["", ""],
      });
    }
  }

  // Randomly (but evenly) spread one-off items over eligible sellers
  const order = UNIQUE_DEFS.map((d, i) => ({ d, k: rng(), i })).sort((a, b) => a.k - b.k);
  for (const { d } of order) {
    const [title, category, style, color, material, season, base] = d;
    const eligible = SELLERS.filter((s) => {
      if (s.id === "h7" || s.id === "l6") return category === "kids";
      if (s.id === "h6") return ["sneaker", "runner", "velcro"].includes(style);
      if (s.id === "h8") return category !== "kids";
      return true;
    });
    const min = Math.min(...eligible.map((s) => counts[s.id]));
    const seller = pick(eligible.filter((s) => counts[s.id] <= min + 1));
    counts[seller.id]++;
    const finalMaterial: Material =
      seller.tier === "low" && material === "natural" && rng() < 0.6 ? "synthetic" : material;
    const price = priceFor(base, seller, finalMaterial);
    products.push({
      id: "",
      modelId: null,
      title,
      category,
      style,
      color,
      material: finalMaterial,
      season,
      sizes: makeSizes(category),
      price,
      oldPrice: null,
      discountPct: null,
      sellerId: seller.id,
      priority: priorityFor(seller, finalMaterial),
      highlights: highlightsFor(seller, finalMaterial),
      stock: Math.round(between(1, 18)),
      popularity: Math.round(between(10, 90)),
      photos: ["", ""],
    });
  }

  // Entry-price band: exactly 10 one-off items (4 women, 3 men, 3 kids) sit at
  // 20–50 ₾. Everything else is kept above 50 ₾ so the band stays precise.
  const BAND_QUOTA: Record<Category, number> = { women: 4, men: 3, kids: 3 };
  const BAND_PRICES = [24, 27, 29, 32, 35, 38, 41, 44, 47, 49];
  const band = (Object.keys(BAND_QUOTA) as Category[]).flatMap((cat) =>
    products
      .filter((p) => p.category === cat && p.modelId === null)
      .sort((a, b) => a.price - b.price)
      .slice(0, BAND_QUOTA[cat]),
  );
  const bandSet = new Set(band);
  band
    .sort((a, b) => a.price - b.price)
    .forEach((p, i) => (p.price = BAND_PRICES[i]));
  for (const p of products) if (!bandSet.has(p) && p.price <= 50) p.price = 55 + Math.round(rng() * 20);

  // Guarantee every item has its own distinct price
  // (band prices are already distinct; other items only ever move upward, so they never enter the band)
  const used = new Set<number>();
  for (const p of products) {
    while (used.has(p.price)) p.price += 1;
    used.add(p.price);
  }

  // Discount roughly half of the catalog with varied percentages.
  // `price` stays the (unique) current price; `oldPrice` is the original.
  const DISCOUNTS = [10, 15, 20, 25, 30, 40];
  products
    .map((p) => ({ p, k: rng() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, 50)
    .forEach(({ p }, i) => {
      const pct = DISCOUNTS[i % DISCOUNTS.length];
      p.discountPct = pct;
      p.oldPrice = Math.round(p.price / (1 - pct / 100));
    });

  products.forEach((p, i) => (p.id = `p${String(i + 1).padStart(3, "0")}`));

  // Photos: every listing of a shared model shows the same pair of photos (it is the same shoe);
  // one-off items rotate through their style's pool so neighbours look different.
  const cursor = new Map<string[], number>();
  const modelPhotos = new Map<string, [string, string]>();
  for (const p of products) {
    if (p.modelId && modelPhotos.has(p.modelId)) {
      p.photos = modelPhotos.get(p.modelId)!;
      continue;
    }
    const pool = photoPool(p.category, p.style);
    const n = cursor.get(pool) ?? Math.floor(rng() * pool.length);
    cursor.set(pool, n + 1);
    p.photos = [pool[n % pool.length], pool[(n + 1) % pool.length]];
    if (p.modelId) modelPhotos.set(p.modelId, p.photos);
  }

  const models: ShoeModel[] = MODEL_DEFS.map(({ base: _b, listings: _l, ...m }) => m);
  return { products, models };
}

const built = buildCatalog();

export const PRODUCTS: Product[] = built.products;
export const MODELS: ShoeModel[] = built.models;
export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const MODEL_MAP: Record<string, ShoeModel> = Object.fromEntries(MODELS.map((m) => [m.id, m]));

export const PRICE_BOUNDS = {
  min: Math.min(...PRODUCTS.map((p) => p.price)),
  max: Math.max(...PRODUCTS.map((p) => p.price)),
};

export const productsBySeller = (sellerId: string) => PRODUCTS.filter((p) => p.sellerId === sellerId);
