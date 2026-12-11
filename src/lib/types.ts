export type Tier = "high" | "low";
export type LocationKey =
  | "vake"
  | "saburtalo"
  | "center"
  | "lilo"
  | "vokzal"
  | "batumi"
  | "kutaisi"
  | "rustavi"
  | "zugdidi"
  | "gori"
  | "online";
export type Category = "women" | "men" | "kids";
export type Material = "natural" | "synthetic" | "suede" | "textile";
export type Season = "demi" | "summer" | "winter" | "all";
export type ColorKey = "black" | "white" | "brown" | "blue" | "cream" | "red" | "gray" | "beige" | "green" | "pink";
export type ShoeStyle =
  | "sneaker"
  | "runner"
  | "chelsea"
  | "loafer"
  | "oxford"
  | "ballet"
  | "sandal"
  | "winter"
  | "pump"
  | "velcro"
  | "ankle"
  | "espadrille";

export interface Seller {
  id: string;
  name: string;
  tagline: string;
  tier: Tier;
  /** Every seller sells online with courier delivery; `location` adds where (if anywhere) it can be visited. */
  location: LocationKey;
  /** Concrete street address or market spot; null for online-only sellers. */
  address: string | null;
  rating: number;
  reviews: number;
  since: number;
  /** Typical delivery time in days (0 = same day) */
  deliveryDays: number;
  deliveryFee: number;
  freeDeliveryFrom: number | null;
  exchangeDays: number;
  warrantyMonths: number;
  tryOn: boolean;
  perks: string[];
  hue: number;
}

export interface Product {
  id: string;
  modelId: string | null;
  title: string;
  category: Category;
  style: ShoeStyle;
  color: ColorKey;
  material: Material;
  season: Season;
  sizes: number[];
  price: number;
  oldPrice: number | null;
  /** Discount percentage applied to oldPrice (null = full price) */
  discountPct: number | null;
  sellerId: string;
  /** Headline priority of this specific listing */
  priority: string;
  highlights: Highlight[];
  stock: number;
  popularity: number;
}

export interface ShoeModel {
  id: string;
  name: string;
  category: Category;
  style: ShoeStyle;
  color: ColorKey;
  season: Season;
  description: string;
}

export type SortKey = "recommended" | "price_asc" | "price_desc" | "discount" | "rating";

export interface Filters {
  q: string;
  category: Category | "all";
  locations: LocationKey[];
  materials: Material[];
  sizes: number[];
  colors: ColorKey[];
  seasons: Season[];
  sellerIds: string[];
  priceMin: number | null;
  priceMax: number | null;
}

export interface Highlight {
  text: string;
  good: boolean;
}
