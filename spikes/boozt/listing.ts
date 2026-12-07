// Reads one Boozt list page. The page carries its data as JSON in
// <script data-js-react-on-rails-store="store">: 80 colorways per page, each with the
// sizes in stock (checked against a product page: they match its InStock sizes
// exactly), prices, and an image whose file name holds the style code.

export type Colorway = {
  id: number;
  name: string;
  color: string;
  /** New Balance's own code for this colorway (U740BS2), read from the image file name. */
  styleCode: string | undefined;
  sizesInStock: string[];
  inStock: boolean;
  /** Boozt's stock level for the whole colorway: good / few / last. */
  stockLevel: string;
  price: number | undefined;
  regularPrice: number | undefined;
  /** "Discount when the offer is activated": a price the shopper has to click to get. */
  activatedDiscountPrice: number | undefined;
  url: string;
};

export type ListPage = {
  currentPage: number;
  pageCount: number;
  totalProducts: number;
  colorways: Colorway[];
  /** The store's own size filter: size label ("47", "42,5") → how many colorways. */
  sizeFilterCounts: Map<string, number>;
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);

function field(from: unknown, ...path: string[]): unknown {
  let current = from;
  for (const key of path) current = isObject(current) ? current[key] : undefined;
  return current;
}

const asString = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);
const asNumber = (value: unknown): number | undefined => (typeof value === "number" ? value : undefined);
const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

function asPrice(value: unknown): number | undefined {
  const price = Number(asString(field(value, "price")));
  return Number.isFinite(price) && price > 0 ? price : undefined;
}

// nbau740bs2_cblack_vu740bs2bla.webp → U740BS2 ("nba" is Boozt's prefix for New Balance).
function styleCodeFromImage(url: string | undefined): string | undefined {
  const fileName = url ? new URL(url).pathname.split("/").pop() : undefined;
  const code = /^nba([a-z0-9]+)_c/.exec(fileName ?? "")?.[1];
  return code?.toUpperCase();
}

function readColorway(raw: unknown): Colorway | undefined {
  const data = field(raw, "data");
  const id = asNumber(field(data, "variant_id"));
  const productUrl = asString(field(data, "product_url"));
  const eanId = asNumber(field(data, "ean_id"));
  if (id === undefined || productUrl === undefined) return undefined;
  const prices = field(data, "prices");
  const sale = asPrice(field(prices, "sale"));
  const base = asPrice(field(prices, "base"));
  return {
    id,
    name: asString(field(data, "product_name")) ?? "(no name)",
    color: asString(field(data, "color_name")) ?? "",
    styleCode: styleCodeFromImage(asString(field(asArray(field(data, "media"))[0], "url"))),
    sizesInStock: asArray(field(data, "sizes")).filter((size): size is string => typeof size === "string"),
    inStock: field(data, "in_stock") === true,
    stockLevel: asString(field(data, "stock_status")) ?? "?",
    price: sale ?? base,
    regularPrice: sale === undefined ? undefined : base,
    activatedDiscountPrice: asPrice(field(prices, "optin")),
    // The product address is shared by all colorways of a model; the EAN id picks one.
    url: eanId === undefined ? productUrl : `${productUrl}/${eanId}`,
  };
}

function readSizeFilter(store: unknown): Map<string, number> {
  const counts = new Map<string, number>();
  for (const option of asArray(field(store, "filters", "dropdownFilters", "size", "options"))) {
    const name = asString(field(option, "name"));
    const count = asNumber(field(option, "count"));
    if (name !== undefined && count !== undefined) counts.set(name, count);
  }
  return counts;
}

/** Throws with a clear reason when the page isn't the list page we expect. */
export function readListPage(html: string): ListPage {
  const script = /<script[^>]*data-js-react-on-rails-store="store"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (script === undefined) throw new Error("no product data block on the page");
  const store: unknown = JSON.parse(script);
  const pagination = field(store, "listing", "pagination");
  const rawProducts = asArray(field(store, "listing", "products"));
  const colorways = rawProducts.map(readColorway).filter((colorway) => colorway !== undefined);
  if (colorways.length < rawProducts.length) {
    throw new Error(`${rawProducts.length - colorways.length} products had no id or address`);
  }
  return {
    currentPage: asNumber(field(pagination, "currentPage")) ?? 0,
    pageCount: asNumber(field(pagination, "pageCount")) ?? 0,
    totalProducts: asNumber(field(pagination, "totalProducts")) ?? 0,
    colorways,
    sizeFilterCounts: readSizeFilter(store),
  };
}
