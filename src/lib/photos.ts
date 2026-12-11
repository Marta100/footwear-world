import type { Category, ShoeStyle } from "./types";

/**
 * Real footwear photography from Unsplash (images.unsplash.com, free Unsplash License).
 * Only product shots without visible brand logos are used, because every store here is fictional.
 * IDs are grouped by shoe style; kids' shoes have their own pools.
 */
const ADULT: Record<ShoeStyle, string[]> = {
  sneaker: [
    "1603808033192-082d6919d3e1",
    "1727061180303-d91cdeca6f9c",
    "1603808033596-5d1fa1629eae",
    "1622760806530-3cb6301c087d",
    "1699092372473-a829f4421580",
    "1560769629-975ec94e6a86",
  ],
  runner: ["1560769629-975ec94e6a86", "1699092372473-a829f4421580", "1727061180303-d91cdeca6f9c", "1622760806530-3cb6301c087d"],
  chelsea: [
    "1608629601270-a0007becead3",
    "1534233812932-59b8fa1b780c",
    "1788478963160-1c38139e2932",
    "1788478963164-a2eb8fabc3bc",
    "1777987601677-3059be0e1388",
    "1777987601423-f350ac29b3e9",
    "1788478963145-4b90e3010698",
  ],
  loafer: [
    "1616406432452-07bc5938759d",
    "1662541089338-c7d53b88be70",
    "1784822041003-504771076494",
    "1777987601447-266e128de448",
    "1576792741377-eb0f4f6d1a47",
    "1676121270762-47c8d3a7b9d5",
    "1615979474401-8a6a344de5bd",
    "1678784973073-f6a227408e81",
  ],
  oxford: [
    "1614253429340-98120bd6d753",
    "1614252235316-8c857d38b5f4",
    "1625357165350-bdbcb6d7d524",
    "1563434649554-58f91d22ec2c",
    "1552422554-0d5af0c79fc6",
    "1603191659812-ee978eeeef76",
    "1549290127-7f758fdadff7",
    "1616696038562-574c18066055",
    "1668069226492-508742b03147",
  ],
  ballet: ["1775297832774-9eb647970c68", "1654945419086-bcb1c1e1b875", "1758542988664-49951c5b1999", "1678784973073-f6a227408e81"],
  sandal: [
    "1585120824848-8a5cd41493d2",
    "1627388484741-74dcc56ec343",
    "1596523027665-9da35ced2388",
    "1562273138-f46be4ebdf33",
    "1630407332126-70ebb700976b",
    "1758274406801-53151bcb4af7",
  ],
  winter: ["1768155376869-c07db06f2c47", "1520718458542-6208153eb61a", "1613662083544-555669c31a3c", "1611193876764-7611520c8582"],
  pump: [
    "1535043934128-cf0b28d52f95",
    "1543163521-1bf539c55dd2",
    "1573100925118-870b8efc799d",
    "1590099033615-be195f8d575c",
    "1574791418059-2e8d961ab4fb",
    "1596703263926-eb0762ee17e4",
  ],
  velcro: ["1603808033192-082d6919d3e1", "1622760806530-3cb6301c087d"],
  ankle: [
    "1605733160314-4fc7dac4bb16",
    "1610398752800-146f269dfcc8",
    "1605732440685-d0654d81aa30",
    "1763661300203-aa3e2702f510",
    "1605733513549-de9b150bd70d",
    "1764590544650-ca51cd3eb207",
    "1621996659490-3275b4d0d951",
  ],
  espadrille: ["1565953198075-db265882ee68", "1559504344-33abd17324d5", "1788773396956-086888993825"],
};

const KIDS_GENERAL = [
  "1783524810691-06673a415621",
  "1678192568478-9488ee55def6",
  "1764155161021-bab07b550c01",
  "1497319892902-e0a47680bb6b",
  "1788773396956-086888993825",
  "1513091250092-b06c2b7981bc",
];
const KIDS: Partial<Record<ShoeStyle, string[]>> = {
  winter: ["1760467958224-f2a12a890a55", "1768699143835-15217d5d5a57"],
  sandal: ["1742390671765-c87aaed67ad8", "1497319892902-e0a47680bb6b"],
};

/** Crisp source size; next/image resizes it per device. Portrait 4:5 matches the card frame. */
export const photoUrl = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 1.25)}&q=80`;

export function photoPool(category: Category, style: ShoeStyle): string[] {
  if (category === "kids") return KIDS[style] ?? KIDS_GENERAL;
  return ADULT[style];
}

/** Hero and category tiles */
export const HERO_PHOTOS = {
  main: "1608629601270-a0007becead3",
  second: "1603808033192-082d6919d3e1",
};
export const TILE_PHOTOS: Record<Category, string> = {
  women: "1605733160314-4fc7dac4bb16",
  men: "1614253429340-98120bd6d753",
  kids: "1678192568478-9488ee55def6",
};
