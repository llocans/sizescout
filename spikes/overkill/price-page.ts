// Reads the price a product page shows, and for which country, so we know what the
// numbers in products.json mean. Shopify sets prices per visitor country: from Latvia the
// page says "€161,67 … 21% PVN included" (PVN = Latvian VAT) and products.json says 161.67.

export type PagePrice = {
  price: number | undefined;
  currency: string | undefined;
  /** The country the shop decided we're in (from our address). */
  shopCountry: string | undefined;
  /** The page's own words about tax and shipping, e.g. "21% PVN included. Shipping calculated at checkout." */
  taxNote: string | undefined;
};

const meta = (html: string, property: string) =>
  new RegExp(`<meta[^>]*property="${property}"[^>]*content="([^"]*)"`).exec(html)?.[1];

// "161,67" or "1.161,67" (comma for cents, as from Latvia) and "161.67" or "1,161.67".
function readAmount(text: string): number | undefined {
  const commaCents = /,\d{1,2}$/.test(text);
  const amount = Number(commaCents ? text.replace(/\./g, "").replace(",", ".") : text.replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : undefined;
}

function plainText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function readPricePage(html: string): PagePrice {
  // og:price is the selected size's price, written the shop's way ("161,67").
  const amount = meta(html, "og:price:amount");
  const policies = /<div class="product-policies[^"]*">([\s\S]*?)<\/div>/.exec(html)?.[1];
  return {
    price: amount === undefined ? undefined : readAmount(amount),
    currency: meta(html, "og:price:currency"),
    shopCountry: /Shopify\.country = "([A-Z]{2})"/.exec(html)?.[1],
    taxNote: policies === undefined ? undefined : plainText(policies).slice(0, 160) || undefined,
  };
}
