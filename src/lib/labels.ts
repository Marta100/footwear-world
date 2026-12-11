import type { Category, ColorKey, LocationKey, Material, Season, ShoeStyle, SortKey } from "./types";

export const CURRENCY = "₾";

export const formatPrice = (n: number) =>
  `${n.toLocaleString("ka-GE", { maximumFractionDigits: 0 })} ${CURRENCY}`;

export const LOCATION_LABEL: Record<LocationKey, string> = {
  vake: "ვაკე",
  saburtalo: "საბურთალო",
  center: "ცენტრი",
  lilo: "ლილოს ბაზრობა",
  vokzal: "ვაგზლის ბაზრობა",
  batumi: "ბათუმი",
  kutaisi: "ქუთაისი",
  rustavi: "რუსთავი",
  zugdidi: "ზუგდიდი",
  gori: "გორი",
  online: "მხოლოდ ონლაინ",
};

/** Location groups for filters and the store directory. */
export const LOCATION_GROUPS: { label: string; keys: LocationKey[] }[] = [
  { label: "თბილისი", keys: ["vake", "saburtalo", "center"] },
  { label: "ბაზრობები", keys: ["lilo", "vokzal"] },
  { label: "სხვა ქალაქები", keys: ["batumi", "kutaisi", "rustavi", "zugdidi", "gori"] },
  { label: "ონლაინ", keys: ["online"] },
];

export const ONLINE_ONLY = "მხოლოდ ონლაინ";
export const ONLINE_BASELINE = "ონლაინ გაყიდვა და კურიერით მიწოდება";

/** Address beside a store name, or the online-only status. */
export const sellerPlace = (s: { address: string | null }) => s.address ?? ONLINE_ONLY;

export const isMarket = (s: { location: LocationKey }) => s.location === "lilo" || s.location === "vokzal";

export const CATEGORY_LABEL: Record<Category | "all", string> = {
  all: "ყველა",
  women: "ქალის",
  men: "მამაკაცის",
  kids: "ბავშვის",
};

export const MATERIAL_LABEL: Record<Material, string> = {
  natural: "ნატურალური ტყავი",
  synthetic: "ხელოვნური ტყავი",
  suede: "ნატურალური ზამში",
  textile: "სუნთქვადი ტექსტილი",
};

export const SEASON_LABEL: Record<Season, string> = {
  demi: "გაზაფხული-შემოდგომა",
  summer: "ზაფხული",
  winter: "ზამთარი",
  all: "ყველა სეზონი",
};

export const COLOR_LABEL: Record<ColorKey, string> = {
  black: "შავი",
  white: "თეთრი",
  brown: "ყავისფერი",
  blue: "ლურჯი",
  cream: "კრემისფერი",
  red: "წითელი",
  gray: "ნაცრისფერი",
  beige: "ბეჟი",
  green: "მწვანე",
  pink: "ვარდისფერი",
};

export const COLOR_SWATCH: Record<ColorKey, string> = {
  black: "#1f1d1b",
  white: "#f7f5f0",
  brown: "#7a4a2b",
  blue: "#2c4f86",
  cream: "#efe2c6",
  red: "#b3322c",
  gray: "#8b8d90",
  beige: "#d8bf9c",
  green: "#3f6b4c",
  pink: "#e6a5b4",
};

export const STYLE_LABEL: Record<ShoeStyle, string> = {
  sneaker: "სნიკერი",
  runner: "სარბენი კედი",
  chelsea: "ჩელსის ბოტი",
  loafer: "ლოფერი",
  oxford: "ოქსფორდი",
  ballet: "ბალეტკა",
  sandal: "სანდალი",
  winter: "ზამთრის ბოტი",
  pump: "ქუსლიანი ტუფლი",
  velcro: "ლიპუჩიანი კედი",
  ankle: "ნახევარჩექმა",
  espadrille: "ესპადრილი",
};

export const SORT_LABEL: Record<SortKey, string> = {
  recommended: "რეკომენდებული",
  discount: "ფასდაკლებული ფეხსაცმელები",
  price_asc: "ფასი: ზრდადობით",
  price_desc: "ფასი: კლებადობით",
  rating: "მაღაზიის რეიტინგით",
};

export const ADULT_SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45];
export const KID_SIZES = [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];

export const deliveryLabel = (days: number) =>
  days === 0 ? "იმავე დღეს" : days === 1 ? "1 დღეში" : `${days} დღეში`;

