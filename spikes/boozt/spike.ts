// M1 slice 3: can we read Boozt's New Balance stock per size, from the laptop and from
// GitHub Actions? Reads every page of NB men's and women's shoes (JSON inside the page;
// robots.txt forbids /api/), prints each colorway in stock in men's EU 47 / women's EU 42,
// and checks the count against the store's own size filter. Run:
//   node spikes/boozt/spike.ts

import { createPoliteClient, USER_AGENT, type FetchOutcome } from "../lib/polite.ts";
import { parseRobots, type RobotsPolicy } from "../lib/robots.ts";
import { whereAreWe } from "../lib/where.ts";
import { readListPage, type Colorway, type ListPage } from "./listing.ts";

const ORIGIN = "https://www.boozt.com";
const ROBOTS_NAME = "SizeScout-research";

type Search = { label: string; path: string; size: string };

// Only the Latvian-language pages: robots.txt forbids /lv/en/. All NB shoes sit under
// "sport" (the brand's men's page lists only that section).
const SEARCHES: Search[] = [
  { label: "Men's EU 47", path: "/lv/lv/new-balance/viriesiem/sportam/apavi", size: "47" },
  { label: "Women's EU 42", path: "/lv/lv/new-balance/sievietem/sportam/apavi", size: "42" },
];

type SearchResult = {
  search: Search;
  colorways: Colorway[];
  pagesRead: number;
  pageCount: number;
  totalProducts: number;
  storeFilterCount: number | undefined;
  problem: string | undefined;
};

// 10 s, not our usual 2 s: at 2 s, Cloudflare refused 3 of 5 Actions runs after 2–4 pages.
const client = createPoliteClient({ minGapMs: 10_000 });
let robots: RobotsPolicy | undefined;
let requests = 0;

function describeFailure(outcome: FetchOutcome): string {
  if (outcome.kind === "network-error") return `network error: ${outcome.message}`;
  if (outcome.kind === "redirect-not-followed") return `${outcome.status} redirect to ${outcome.to} (${outcome.reason})`;
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(outcome.body)?.[1]?.trim();
  const wait = outcome.retryAfter ? ` · Retry-After: ${outcome.retryAfter}` : "";
  return `HTTP ${outcome.status}${title ? ` · page title: ${title}` : ""}${wait} · page says: ${visibleText(outcome.body)}`;
}

// The refusal page's own words, short: they may say why (rate limit, bot check, ban).
function visibleText(html: string): string {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 300 ? `${text.slice(0, 300)}…` : text || "(nothing)";
}

async function fetchPage(url: string): Promise<{ page?: ListPage; problem?: string }> {
  const verdict = robots?.check(url);
  if (!verdict?.allowed) return { problem: `not asked: robots.txt forbids it (${verdict?.rule ?? "not read"})` };
  if (client.isStopped()) return { problem: "not asked: the store refused twice in a row" };
  requests++;
  const outcome = await client.get(url);
  if (outcome.kind !== "response" || outcome.status !== 200) return { problem: describeFailure(outcome) };
  try {
    const page = readListPage(outcome.body);
    const kb = Math.round(outcome.bytes / 1024);
    console.log(`  page ${page.currentPage}/${page.pageCount} · ${outcome.ms} ms · ${kb} KB · ${page.colorways.length} colorways`);
    return { page };
  } catch (error) {
    return { problem: `page didn't read: ${error instanceof Error ? error.message : String(error)}` };
  }
}

async function runSearch(search: Search): Promise<SearchResult> {
  console.log(`\n== ${search.label} · ${ORIGIN}${search.path}`);
  const result: SearchResult = {
    search,
    colorways: [],
    pagesRead: 0,
    pageCount: 0,
    totalProducts: 0,
    storeFilterCount: undefined,
    problem: undefined,
  };
  const seen = new Set<number>();
  for (let pageNumber = 1; pageNumber === 1 || pageNumber <= result.pageCount; pageNumber++) {
    const url = `${ORIGIN}${search.path}${pageNumber > 1 ? `?page=${pageNumber}` : ""}`;
    const { page, problem } = await fetchPage(url);
    if (!page) {
      result.problem = `page ${pageNumber}: ${problem}`;
      console.log(`  ${result.problem}`);
      break;
    }
    if (pageNumber === 1) {
      result.pageCount = page.pageCount;
      result.totalProducts = page.totalProducts;
      result.storeFilterCount = [...page.sizeFilterCounts].find(([name]) => name.replace(",", ".") === search.size)?.[1];
    }
    result.pagesRead++;
    // A colorway can move to the next page while we read; count it once.
    for (const colorway of page.colorways) {
      if (seen.has(colorway.id)) continue;
      seen.add(colorway.id);
      result.colorways.push(colorway);
    }
  }
  return result;
}

const euros = (value: number | undefined) => (value === undefined ? "?" : `${value.toFixed(2)} €`);

function printRows(result: SearchResult): Colorway[] {
  const matches = result.colorways.filter((c) => c.inStock && c.sizesInStock.includes(result.search.size));
  console.log(`\n  In stock in EU ${result.search.size}: name · style code · color · size · price · in stock · link`);
  for (const c of matches) {
    const extras = [
      c.regularPrice === undefined ? "" : `regular ${euros(c.regularPrice)}`,
      c.activatedDiscountPrice === undefined ? "" : `${euros(c.activatedDiscountPrice)} with the click-to-activate discount`,
    ].filter(Boolean);
    console.log(
      `  ${c.name} · ${c.styleCode ?? "no code"} · ${c.color} · ${result.search.size} · ${euros(c.price)}` +
        `${extras.length ? ` (${extras.join("; ")})` : ""} · yes (colorway: ${c.stockLevel}) · ${c.url}`,
    );
  }
  return matches;
}

function printCount(result: SearchResult, matches: Colorway[]): string {
  const codes = new Set(matches.map((c) => c.styleCode ?? `id ${c.id}`));
  const unisex = [...codes].filter((code) => code.startsWith("U")).length;
  const complete = result.colorways.length === result.totalProducts && !result.problem;
  const filter = result.storeFilterCount;
  const verdict = filter === undefined ? "store filter not found" : filter === codes.size ? "match" : "DIFFERENT";
  console.log(
    `\n  Count: ${codes.size} styles in stock in EU ${result.search.size} (${unisex} unisex U…)` +
      ` · store's own size filter: ${filter ?? "?"} → ${verdict}`,
  );
  console.log(
    `  Read ${result.colorways.length} of ${result.totalProducts} colorways the store lists` +
      ` (${result.pagesRead}/${result.pageCount} pages)${complete ? "" : " · INCOMPLETE"}`,
  );
  if (codes.size !== matches.length) console.log(`  Note: ${matches.length} colorways share ${codes.size} style codes`);
  return `${codes.size} (filter ${filter ?? "?"}, ${verdict})${complete ? "" : ", incomplete"}`;
}

async function main(): Promise<void> {
  const place = await whereAreWe();
  console.log(`SizeScout Boozt spike · ${new Date().toISOString()}`);
  console.log(`Running on: ${place} · Node ${process.version}`);
  console.log(`User agent: ${USER_AGENT}`);

  requests++;
  const robotsOutcome = await client.get(`${ORIGIN}/robots.txt`);
  if (robotsOutcome.kind !== "response" || robotsOutcome.status !== 200) {
    console.log(`\nrobots.txt: ${describeFailure(robotsOutcome)}. Without it we ask nothing else.`);
    console.log(`\n## Result: refused on request 1 of 1 (${describeFailure(robotsOutcome)})`);
    return;
  }
  robots = parseRobots(robotsOutcome.body, ROBOTS_NAME);
  client.useRobots(robots);
  console.log(`robots.txt: 200 · ${robotsOutcome.ms} ms`);

  const summary: string[] = [];
  const problems: string[] = [];
  for (const search of SEARCHES) {
    const result = await runSearch(search);
    summary.push(`${search.label}: ${printCount(result, printRows(result))}`);
    if (result.problem) problems.push(`${search.label} ${result.problem}`);
  }

  console.log(`\n## Result (${place}, ${requests} requests)`);
  for (const line of summary) console.log(`- ${line}`);
  console.log(problems.length ? `- Refused or broken: ${problems.join("; ")}` : "- No refusals");
}

try {
  await main();
} catch (error) {
  // A crash is a bug in the spike; Boozt refusing us is a finding and still exits 0.
  console.error("Spike crashed:", error);
  process.exitCode = 1;
}
