// The candidate stores from docs/research/store-check.md and what we ask each one.
// Addresses were picked by hand on 2026-12-07 so that robots.txt allows them
// (the probe checks again before every request). Stores known to block
// (Zalando, Sports Direct, NB EU, BSTN, 43einhalb) aren't asked again.

import type { Expect } from "./block-signs.ts";

export type Target = {
  kind: "list" | "data";
  url: string;
  expect: Expect;
  /** A New Balance list page should say "New Balance" somewhere; if not, it's worth a look. */
  expectNewBalance: boolean;
  /** Turns a data answer into one short line of evidence (counts only: the log is public). */
  summarize?: (body: string) => string;
};

export type Store = { name: string; origin: string; minGapMs: number; note?: string; targets: Target[] };

const NORMAL_GAP_MS = 2_000;
const SHOPIFY_GAP_MS = 10_000; // Shopify shops answered 429 to faster scripts before

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function summarizeShopifyProducts(body: string): string {
  const data: unknown = JSON.parse(body);
  const products = isRecord(data) && Array.isArray(data.products) ? data.products : [];
  const newBalance = products.filter(
    (product) => isRecord(product) && typeof product.vendor === "string" && /new balance/i.test(product.vendor),
  );
  return `${products.length} products returned, ${newBalance.length} by New Balance`;
}

function summarizeSportlandCount(body: string): string {
  const data: unknown = JSON.parse(body);
  const products = isRecord(data) && isRecord(data.data) ? data.data.products : undefined;
  const total = isRecord(products) ? products.total_count : undefined;
  return typeof total === "number" ? `${total} New Balance products in the catalog` : "no product count in the answer";
}

const sportlandQuery = '{products(filter:{name:{like:"%New Balance%"}},pageSize:1){total_count}}';

type ShopifyPaths = { list: string; data: string; expectNewBalance: boolean };

function shopify(name: string, origin: string, paths: ShopifyPaths, note?: string): Store {
  return {
    name,
    origin,
    minGapMs: SHOPIFY_GAP_MS,
    note,
    targets: [
      { kind: "list", url: `${origin}${paths.list}`, expect: "html", expectNewBalance: paths.expectNewBalance },
      {
        kind: "data",
        url: `${origin}${paths.data}`,
        expect: "json",
        expectNewBalance: false,
        summarize: summarizeShopifyProducts,
      },
    ],
  };
}

const NEW_BALANCE_COLLECTION: ShopifyPaths = {
  list: "/collections/new-balance",
  data: "/collections/new-balance/products.json?limit=30",
  expectNewBalance: true,
};

export const STORES: Store[] = [
  {
    name: "Boozt",
    origin: "https://www.boozt.com",
    minGapMs: NORMAL_GAP_MS,
    note: "robots.txt forbids /api/ and /lv/en/, so only the Latvian-language page",
    targets: [{ kind: "list", url: "https://www.boozt.com/lv/lv/new-balance", expect: "html", expectNewBalance: true }],
  },
  {
    name: "Sportland",
    origin: "https://sportland.lv",
    minGapMs: NORMAL_GAP_MS,
    targets: [
      { kind: "list", url: "https://sportland.lv/new-balance", expect: "html", expectNewBalance: true },
      {
        kind: "data",
        url: `https://sportland.lv/graphql?query=${encodeURIComponent(sportlandQuery)}`,
        expect: "json",
        expectNewBalance: false,
        summarize: summarizeSportlandCount,
      },
    ],
  },
  {
    name: "eapavi.lv",
    origin: "https://eapavi.lv",
    minGapMs: NORMAL_GAP_MS,
    note: "robots.txt forbids its API addresses (/m-api/, /t-api/, /n-api/)",
    targets: [{ kind: "list", url: "https://eapavi.lv/c/viriesu/zimols:new_balance", expect: "html", expectNewBalance: true }],
  },
  {
    name: "hhv.de",
    origin: "https://www.hhv.de",
    minGapMs: NORMAL_GAP_MS,
    targets: [
      {
        kind: "list",
        url: "https://www.hhv.de/en-LV/clothing/catalog/new-balance-hhv-clothing-L197N3",
        expect: "html",
        expectNewBalance: true,
      },
    ],
  },
  {
    name: "Footshop",
    origin: "https://www.footshop.eu",
    minGapMs: NORMAL_GAP_MS,
    note: "robots.txt forbids /api/ and /graphql/",
    targets: [{ kind: "list", url: "https://www.footshop.eu/en/23_new-balance", expect: "html", expectNewBalance: true }],
  },
  shopify("Sneakersnstuff", "https://www.sneakersnstuff.com", NEW_BALANCE_COLLECTION),
  shopify("Overkill", "https://www.overkillshop.com", NEW_BALANCE_COLLECTION),
  shopify(
    "Andypola",
    "https://www.andypola.com",
    // Its EU 47 collection gives 0 products as JSON, so the shop-wide list instead.
    { list: "/en/collections/shoes-size-47-men", data: "/products.json?limit=30", expectNewBalance: false },
    "sells its own brands: no New Balance found (NB collection and vendor page are 404)",
  ),
  {
    name: "About You",
    origin: "https://www.aboutyou.lv",
    minGapMs: NORMAL_GAP_MS,
    note: "data address unknown yet (the list loads by JavaScript)",
    targets: [
      {
        kind: "list",
        url: "https://www.aboutyou.lv/c/sievietem/apavi-20207?brand=new-balance-974",
        expect: "html",
        expectNewBalance: true,
      },
    ],
  },
];
