// M1 slice 4: can we read Overkill's New Balance stock per size, from the laptop and from
// GitHub Actions? Overkill is a Shopify shop: the collection's products.json lists every
// product with each size's `available` flag and price. Prints each style in stock in men's
// EU 47 / women's EU 42 (plus the men's EU 47.5 count), compares the counts with slice 2's
// hand counts, and opens one product page to see which price and VAT the shop shows this
// run's country. Facts only: no images or descriptions (the developer's terms decision). Run:
//   node spikes/overkill/spike.ts

import { describeFailure } from "../lib/describe.ts";
import { createPoliteClient, USER_AGENT } from "../lib/polite.ts";
import { parseRobots, type RobotsPolicy } from "../lib/robots.ts";
import { whereAreWe } from "../lib/where.ts";
import { readPricePage, type PagePrice } from "./price-page.ts";
import { readProductsPage, type Size, type Style } from "./products.ts";

const ORIGIN = "https://www.overkillshop.com";
const ROBOTS_NAME = "SizeScout-research";
const COLLECTION = "/collections/new-balance/products.json";
const PAGE_SIZE = 250; // the most Shopify gives per page
const MAX_PAGES = 10;

type Search = { label: string; group: "men" | "women"; size: number; handCount: number; printRows: boolean };

// handCount: slice 2's count by hand, 2026-12-07 (docs/research/store-check.md).
const SEARCHES: Search[] = [
  { label: "Men's EU 47", group: "men", size: 47, handCount: 4, printRows: true },
  { label: "Women's EU 42", group: "women", size: 42, handCount: 83, printRows: true },
  { label: "Men's EU 47.5", group: "men", size: 47.5, handCount: 22, printRows: false },
];

type Match = { style: Style; size: Size; why: string };

// 10 s: Shopify shops answered 429 at faster paces (slice 1).
const client = createPoliteClient({ minGapMs: 10_000 });
let robots: RobotsPolicy | undefined;
let requests = 0;

async function ask(url: string): Promise<{ body?: string; note?: string; problem?: string }> {
  const verdict = robots?.check(url);
  if (!verdict?.allowed) return { problem: `not asked: robots.txt forbids it (${verdict?.rule ?? "not read"})` };
  if (client.isStopped()) return { problem: "not asked: the store refused twice in a row" };
  requests++;
  const outcome = await client.get(url);
  if (outcome.kind !== "response" || outcome.status !== 200) return { problem: describeFailure(outcome) };
  return { body: outcome.body, note: `${outcome.ms} ms · ${Math.round(outcome.bytes / 1024)} KB` };
}

async function readCollection(): Promise<{ styles: Style[]; problem?: string }> {
  console.log(`\n== New Balance collection · ${ORIGIN}${COLLECTION}`);
  const styles = new Map<number, Style>();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const answer = await ask(`${ORIGIN}${COLLECTION}?limit=${PAGE_SIZE}&page=${page}`);
    if (answer.body === undefined) return { styles: [...styles.values()], problem: `page ${page}: ${answer.problem}` };
    let found: Style[];
    try {
      found = readProductsPage(answer.body, ORIGIN);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      return { styles: [...styles.values()], problem: `page ${page} didn't read: ${reason}` };
    }
    console.log(`  page ${page} · ${answer.note} · ${found.length} products`);
    // A product can move to the next page while we read; count it once.
    for (const style of found) styles.set(style.id, style);
    // A page shorter than the limit is the last one: no need to ask for an empty page.
    if (found.length < PAGE_SIZE) return { styles: [...styles.values()] };
  }
  return { styles: [...styles.values()], problem: `stopped after ${MAX_PAGES} pages` };
}

function whyItFits(style: Style, group: Search["group"]): string | undefined {
  if (style.kids) return undefined;
  if (group === "men" && style.men) return "tag Men";
  if (group === "women" && style.women) return "tag Women";
  if (style.styleCode?.startsWith("U")) return "unisex U… code";
  if (style.unisex) return "tag Unisex";
  return undefined;
}

function findMatches(styles: Style[], search: Search): { matches: Match[]; unplaced: Style[] } {
  const matches: Match[] = [];
  const unplaced: Style[] = [];
  for (const style of styles) {
    const size = style.sizes.find((s) => s.eu === search.size && s.available);
    if (!size) continue;
    const why = whyItFits(style, search.group);
    if (why) matches.push({ style, size, why });
    else if (!style.kids && !style.men && !style.women) unplaced.push(style);
  }
  return { matches, unplaced };
}

const linkTo = (match: Match) => `${match.style.url}?variant=${match.size.variantId}`;
const money = (value: number | undefined, currency: string) => (value === undefined ? "?" : `${value.toFixed(2)} ${currency}`);

// One product page: which price, currency and VAT the shop shows this run's country.
async function checkPrice(match: Match): Promise<{ page?: PagePrice; line: string }> {
  const url = linkTo(match);
  console.log(`\n== Price check · ${url}`);
  const answer = await ask(url);
  if (answer.body === undefined) return { line: `price check failed: ${answer.problem}` };
  const page = readPricePage(answer.body);
  const same = page.price !== undefined && page.price === match.size.price;
  const line =
    `products.json ${match.size.price ?? "?"} · page ${page.price ?? "?"} ${page.currency ?? "?"}` +
    ` → ${same ? "same" : "DIFFERENT"} · shop country ${page.shopCountry ?? "?"} · "${page.taxNote ?? "no tax note found"}"`;
  console.log(`  ${answer.note} · ${line}`);
  return { page, line };
}

function printRows(matches: Match[], currency: string): void {
  console.log(`  name · style code · size · price · in stock · counted because · link`);
  for (const m of matches) {
    const regular = m.size.regularPrice === undefined ? "" : ` (regular ${money(m.size.regularPrice, currency)})`;
    console.log(
      `  ${m.style.name} · ${m.style.styleCode ?? "no code"} · EU ${m.size.label} · ${money(m.size.price, currency)}${regular}` +
        ` · yes · ${m.why} · ${linkTo(m)}`,
    );
  }
}

function report(styles: Style[], search: Search, currency: string): string {
  const { matches, unplaced } = findMatches(styles, search);
  console.log(`\n== ${search.label}`);
  if (search.printRows) printRows(matches, currency);
  const codes = new Set(matches.map((m) => m.style.styleCode ?? `id ${m.style.id}`));
  const unisex = new Set(matches.filter((m) => m.style.unisex).map((m) => m.style.styleCode ?? `id ${m.style.id}`));
  const verdict = codes.size === search.handCount ? "match" : "DIFFERENT";
  console.log(
    `  Count: ${codes.size} styles in stock in EU ${search.size} (${unisex.size} unisex: U… code or tag Unisex)` +
      ` · slice 2 hand count: ${search.handCount} → ${verdict}`,
  );
  if (codes.size !== matches.length) console.log(`  Note: ${matches.length} products share ${codes.size} style codes`);
  if (unplaced.length) {
    console.log(`  Not counted, no Men/Women tag and no U… code: ${unplaced.map((s) => s.styleCode ?? s.name).join(", ")}`);
  }
  return `${search.label}: ${codes.size} (slice 2: ${search.handCount}, ${verdict})`;
}

async function main(): Promise<void> {
  const place = await whereAreWe();
  console.log(`SizeScout Overkill spike · ${new Date().toISOString()}`);
  console.log(`Running on: ${place} · Node ${process.version}`);
  console.log(`User agent: ${USER_AGENT}`);

  requests++;
  const robotsOutcome = await client.get(`${ORIGIN}/robots.txt`);
  if (robotsOutcome.kind !== "response" || robotsOutcome.status !== 200) {
    console.log(`\n## Result: refused on request 1 of 1, robots.txt (${describeFailure(robotsOutcome)})`);
    return;
  }
  robots = parseRobots(robotsOutcome.body, ROBOTS_NAME);
  client.useRobots(robots);
  console.log(`robots.txt: 200 · ${robotsOutcome.ms} ms`);

  const { styles, problem } = await readCollection();
  if (problem) console.log(`  ${problem}`);
  const kids = styles.filter((s) => s.kids).length;
  const odd = styles.flatMap((s) => s.sizes.filter((size) => size.eu === undefined).map((size) => size.label));
  console.log(`  ${styles.length} products read · ${kids} kids' products left out (tag Kids)`);
  if (odd.length) console.log(`  Size labels that aren't numbers, skipped: ${odd.join(", ")}`);

  const sample = findMatches(styles, SEARCHES[0]).matches[0];
  const priceCheck = sample ? await checkPrice(sample) : { line: "price check skipped: nothing in stock in men's EU 47" };
  const currency = priceCheck.page?.currency ?? "(currency unknown)";

  const summary = SEARCHES.map((search) => report(styles, search, currency));
  console.log(`\n## Result (${place}, ${requests} requests)`);
  for (const line of summary) console.log(`- ${line}`);
  console.log(`- Prices: ${priceCheck.line}`);
  console.log(problem ? `- Refused or broken: ${problem}` : "- No refusals");
}

try {
  await main();
} catch (error) {
  // A crash is a bug in the spike; Overkill refusing us is a finding and still exits 0.
  console.error("Spike crashed:", error);
  process.exitCode = 1;
}
