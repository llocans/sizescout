// M1 slice 1: can the candidate stores be reached from here (laptop or GitHub Actions)?
// For each store: robots.txt, one New Balance list page, and the data address where known.
// Prints status, final address, time, size and whether it looks like a block. Run:
//   node spikes/probe/spike.ts

import { createPoliteClient, USER_AGENT, type FetchOutcome } from "../lib/polite.ts";
import { allowEverything, parseRobots, type RobotsPolicy } from "../lib/robots.ts";
import { readOutcome, type Level } from "./block-signs.ts";
import { STORES, type Store, type Target } from "./stores.ts";

type Row = {
  kind: "robots" | Target["kind"];
  url: string;
  level: Level | "skipped";
  status: string;
  ms?: number;
  kb?: number;
  finalUrl?: string;
  /** Language and title: say what a store actually sent (a country page, a bot check…). */
  page?: string;
  note: string;
};

const ROBOTS_NAME = "SizeScout-research";

async function whereAreWe(): Promise<string> {
  const place = process.env.GITHUB_ACTIONS === "true" ? "GitHub Actions" : "laptop";
  // Only the country code, never the address: it explains country redirects.
  try {
    const response = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(10_000),
    });
    const country = /^loc=(\w+)$/m.exec(await response.text())?.[1] ?? "unknown";
    return `${place}, country ${country}`;
  } catch (error) {
    return `${place}, country unknown (${error instanceof Error ? error.message : String(error)})`;
  }
}

function cleanText(raw: string): string {
  const text = raw
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
}

// Some shops set <title> only with JavaScript, so fall back to the link-preview title.
function describePage(html: string): string {
  const lang = /<html[^>]*\slang="([^"]*)"/i.exec(html)?.[1] ?? "?";
  const title =
    /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ??
    /<meta[^>]*property="og:title"[^>]*content="([^"]*)"/i.exec(html)?.[1];
  return `lang=${lang} · title: ${title === undefined ? "(none)" : cleanText(title) || "(empty)"}`;
}

function rowFrom(kind: Row["kind"], url: string, outcome: FetchOutcome, level: Level, note: string): Row {
  if (outcome.kind === "network-error") return { kind, url, level, status: "—", ms: outcome.ms, note };
  if (outcome.kind === "redirect-not-followed") {
    return { kind, url, level, status: String(outcome.status), ms: outcome.ms, note };
  }
  return {
    kind,
    url,
    level,
    status: String(outcome.status),
    ms: outcome.ms,
    kb: Math.round(outcome.bytes / 1024),
    finalUrl: outcome.finalUrl !== url ? outcome.finalUrl : undefined,
    page: outcome.contentType.includes("html") ? describePage(outcome.body) : undefined,
    note,
  };
}

function robotsPolicyFrom(outcome: FetchOutcome, level: Level): RobotsPolicy | undefined {
  if (outcome.kind !== "response") return undefined;
  if (outcome.status === 404 || outcome.status === 410) return allowEverything;
  if (level !== "ok") return undefined;
  return parseRobots(outcome.body, ROBOTS_NAME);
}

function summarize(target: Target, outcome: FetchOutcome, level: Level): string {
  if (!target.summarize || level !== "ok" || outcome.kind !== "response") return "";
  try {
    return target.summarize(outcome.body);
  } catch (error) {
    return `couldn't read the answer: ${error instanceof Error ? error.message : String(error)}`;
  }
}

async function probeStore(store: Store): Promise<Row[]> {
  const client = createPoliteClient({ minGapMs: store.minGapMs });
  const robotsUrl = new URL("/robots.txt", store.origin).href;
  const robotsOutcome = await client.get(robotsUrl);
  const robotsReading = readOutcome(robotsUrl, robotsOutcome, "text", false);
  const rows = [rowFrom("robots", robotsUrl, robotsOutcome, robotsReading.level, robotsReading.note)];
  const policy = robotsPolicyFrom(robotsOutcome, robotsReading.level);
  if (policy) client.useRobots(policy);

  for (const target of store.targets) {
    const skip = (note: string) => rows.push({ kind: target.kind, url: target.url, level: "skipped", status: "—", note });
    if (!policy) {
      skip("not asked: robots.txt couldn't be read");
      continue;
    }
    const verdict = policy.check(target.url);
    if (!verdict.allowed) {
      skip(`not asked: robots.txt forbids it (${verdict.rule})`);
      continue;
    }
    if (client.isStopped()) {
      skip("not asked: the store refused twice in a row");
      continue;
    }
    const outcome = await client.get(target.url);
    const reading = readOutcome(target.url, outcome, target.expect, target.expectNewBalance);
    const note = [reading.note, summarize(target, outcome, reading.level)].filter(Boolean).join("; ");
    rows.push(rowFrom(target.kind, target.url, outcome, reading.level, note));
  }
  return rows;
}

const LEVEL_LABEL: Record<Row["level"], string> = { ok: "OK", check: "CHECK", blocked: "BLOCKED", skipped: "SKIPPED" };

function printRows(store: Store, rows: Row[]): void {
  console.log(`\n== ${store.name} (pause ${store.minGapMs / 1000} s)${store.note ? ` · ${store.note}` : ""}`);
  for (const row of rows) {
    const ms = row.ms === undefined ? "" : `${row.ms} ms`;
    const kb = row.kb === undefined ? "" : `${row.kb} KB`;
    console.log(
      `  ${row.kind.padEnd(6)} ${row.status.padEnd(4)} ${ms.padStart(8)} ${kb.padStart(8)}  ${LEVEL_LABEL[row.level].padEnd(7)}  ${row.url}`,
    );
    if (row.finalUrl) console.log(`${" ".repeat(40)}→ ended at ${row.finalUrl}`);
    if (row.page) console.log(`${" ".repeat(40)}${row.page}`);
    if (row.note) console.log(`${" ".repeat(40)}${row.note}`);
  }
}

function storeVerdict(rows: Row[]): string {
  if (rows.every((row) => row.kind === "robots" || row.level === "skipped")) return "no page fetched";
  const asked = rows.filter((row) => row.level !== "skipped");
  if (asked.every((row) => row.level === "blocked")) return "blocked";
  if (asked.some((row) => row.level === "blocked")) return "partly blocked";
  if (asked.some((row) => row.level === "check")) return "reachable, check notes";
  return "reachable";
}

function cell(rows: Row[], kind: Row["kind"]): string {
  const row = rows.find((candidate) => candidate.kind === kind);
  if (!row) return "—";
  return `${row.status} ${LEVEL_LABEL[row.level]}`;
}

function printSummary(results: Array<{ store: Store; rows: Row[] }>): void {
  console.log("\n## Summary (Markdown, for docs/research/store-check.md)\n");
  console.log("| Store | robots.txt | List page | Data address | Verdict |");
  console.log("|---|---|---|---|---|");
  for (const { store, rows } of results) {
    console.log(
      `| ${store.name} | ${cell(rows, "robots")} | ${cell(rows, "list")} | ${cell(rows, "data")} | ${storeVerdict(rows)} |`,
    );
  }
}

async function main(): Promise<void> {
  console.log(`SizeScout store probe · ${new Date().toISOString()}`);
  console.log(`Running on: ${await whereAreWe()} · Node ${process.version}`);
  console.log(`User agent: ${USER_AGENT}`);
  console.log("Columns: kind, HTTP status, time, size (unpacked), verdict, address");

  const results: Array<{ store: Store; rows: Row[] }> = [];
  for (const store of STORES) {
    const rows = await probeStore(store);
    printRows(store, rows);
    results.push({ store, rows });
  }
  printSummary(results);
}

try {
  await main();
} catch (error) {
  // A crash is a bug in the probe; a store blocking us is a finding and still exits 0.
  console.error("Probe crashed:", error);
  process.exitCode = 1;
}
