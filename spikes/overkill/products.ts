// Reads one page of Overkill's Shopify products.json. One product = one colorway; each
// size is a variant with `available` (can be bought now) and a price. Facts only: images
// and descriptions (`images`, `body_html`) are never read, by the developer's terms
// decision for Overkill (its legal notice forbids reusing its images and texts).

export type Size = {
  /** As the shop writes it: "47", "47.5", once "45." (a typo for 45). */
  label: string;
  /** The label as a number; undefined when it isn't one. */
  eu: number | undefined;
  available: boolean;
  price: number | undefined;
  /** The price before a reduction (Shopify's compare_at_price), only when reduced. */
  regularPrice: number | undefined;
  variantId: number;
};

export type Style = {
  id: number;
  name: string;
  /** New Balance's code for this colorway (U19065IC). */
  styleCode: string | undefined;
  men: boolean;
  women: boolean;
  /** A U… code or the Unisex tag: counts for men and women (M1 counting rules). */
  unisex: boolean;
  kids: boolean;
  sizes: Size[];
  /** The product page; add `?variant=<id>` to open one size. */
  url: string;
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const asString = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);
const asNumber = (value: unknown): number | undefined => (typeof value === "number" ? value : undefined);
const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

function asPrice(value: unknown): number | undefined {
  const price = Number(asString(value));
  return Number.isFinite(price) && price > 0 ? price : undefined;
}

// Usually the title is the code ("U19065IC", "BB550HG1 \"Syracuse\""). A few titles are
// model names ("Gator Run", "Allerdale"); then the code is the tag that also appears in
// the product's address (new-balance-gator-run-ugtr5t9-dry-lime → UGTR5T9).
function readStyleCode(title: string, tags: string[], handle: string): string | undefined {
  const firstWord = title.split(" ")[0] ?? "";
  if (/^[A-Z][A-Z0-9]{4,}$/.test(firstWord)) return firstWord;
  return tags.find((tag) => /^[A-Z][A-Z0-9]{4,}$/.test(tag) && handle.includes(tag.toLowerCase()));
}

function readSize(raw: unknown): Size | undefined {
  const variantId = asNumber(isObject(raw) ? raw.id : undefined);
  const label = asString(isObject(raw) ? raw.option1 : undefined);
  if (!isObject(raw) || variantId === undefined || label === undefined) return undefined;
  const eu = Number(label);
  const price = asPrice(raw.price);
  const compareAt = asPrice(raw.compare_at_price);
  return {
    label,
    eu: label.trim() !== "" && Number.isFinite(eu) ? eu : undefined,
    available: raw.available === true,
    price,
    regularPrice: compareAt !== undefined && price !== undefined && compareAt > price ? compareAt : undefined,
    variantId,
  };
}

function readStyle(raw: unknown, origin: string): Style | undefined {
  if (!isObject(raw)) return undefined;
  const id = asNumber(raw.id);
  const title = asString(raw.title);
  const handle = asString(raw.handle);
  if (id === undefined || title === undefined || handle === undefined) return undefined;
  const tags = asArray(raw.tags).filter((tag): tag is string => typeof tag === "string");
  const hasTag = (name: string) => tags.some((tag) => tag.toLowerCase() === name.toLowerCase());
  const styleCode = readStyleCode(title, tags, handle);
  const rawSizes = asArray(raw.variants);
  const sizes = rawSizes.map(readSize).filter((size) => size !== undefined);
  if (sizes.length < rawSizes.length) throw new Error(`product ${id}: ${rawSizes.length - sizes.length} sizes had no id or label`);
  return {
    id,
    name: `${asString(raw.vendor) ?? ""} ${title}`.trim(),
    styleCode,
    men: hasTag("Men"),
    women: hasTag("Women"),
    unisex: hasTag("Unisex") || (styleCode?.startsWith("U") ?? false),
    kids: hasTag("Kids"),
    sizes,
    url: `${origin}/products/${handle}`,
  };
}

/** Throws with a clear reason when the answer isn't the products.json we expect. */
export function readProductsPage(body: string, origin: string): Style[] {
  const data: unknown = JSON.parse(body);
  if (!isObject(data) || !Array.isArray(data.products)) throw new Error("no `products` list in the answer");
  const styles = data.products.map((raw) => readStyle(raw, origin));
  const broken = styles.filter((style) => style === undefined).length;
  if (broken > 0) throw new Error(`${broken} products had no id, title or address`);
  return styles.filter((style) => style !== undefined);
}
