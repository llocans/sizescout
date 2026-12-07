// Reads one answer from a store and says whether it looks like real content,
// something to look at by hand, or a refusal / bot check.

import type { FetchOutcome } from "../lib/polite.ts";

export type Level = "ok" | "check" | "blocked";
export type Reading = { level: Level; note: string };
export type Expect = "text" | "html" | "json";

// Real bot-check pages are small; only look for these words in small answers,
// because big normal pages can mention them inside scripts.
const SMALL_PAGE_BYTES = 200_000;
const BOT_CHECK_MARKERS: ReadonlyArray<[RegExp, string]> = [
  [/_cf_chl_opt|<title>just a moment/i, "Cloudflare bot check"],
  [/<title>access denied<\/title>/i, "Akamai 'Access Denied' page"],
  [/_incapsula_resource|pardon our interruption/i, "Imperva bot check"],
  [/captcha-delivery\.com/i, "DataDome bot check"],
  [/px-captcha/i, "PerimeterX bot check"],
  [/local_rate_limited/i, "Shopify rate limit"],
  [/verify you are (a )?human|are you a robot/i, "'are you human' page"],
];

function botCheckMarker(body: string, bytes: number): string | undefined {
  if (bytes > SMALL_PAGE_BYTES) return undefined;
  return BOT_CHECK_MARKERS.find(([pattern]) => pattern.test(body))?.[1];
}

// hhv.de answered with a ~2 KB page holding only an obfuscated script and no links:
// a JavaScript challenge that a plain script can't (and shouldn't) pass.
function isTinyScriptOnlyPage(body: string, bytes: number): boolean {
  return bytes < 10_000 && /<script/i.test(body) && !/<a\s/i.test(body);
}

const mentionsNewBalance = (body: string) => /new[\s_-]?balance/i.test(body);

// A redirect to a country version keeps the page's own name (/collections/new-balance →
// /en-eu/collections/new-balance); one to the homepage or a consent page doesn't.
function landedElsewhere(requestedUrl: string, finalUrl: string): boolean {
  if (finalUrl === requestedUrl) return false;
  const lastPart = new URL(requestedUrl).pathname.split("/").filter(Boolean).at(-1) ?? "";
  return !new URL(finalUrl).pathname.includes(lastPart);
}

export function readOutcome(requestedUrl: string, outcome: FetchOutcome, expect: Expect, expectNewBalance: boolean): Reading {
  if (outcome.kind === "network-error") {
    return { level: "blocked", note: `no answer (${outcome.message})` };
  }
  if (outcome.kind === "redirect-not-followed") {
    return { level: "check", note: `redirect not followed: ${outcome.reason} (${outcome.to})` };
  }
  const { status, body, bytes, contentType, finalUrl } = outcome;
  const marker = botCheckMarker(body, bytes);

  if (status === 403 || status === 429 || status === 451 || status >= 500) {
    const names: Record<number, string> = { 403: "refused", 429: "too many requests", 451: "unavailable for legal reasons" };
    const what = names[status] ?? "server error";
    return { level: "blocked", note: marker ? `${what}: ${marker}` : what };
  }
  if (status === 404) return { level: "check", note: "not found (wrong address?)" };
  if (status < 200 || status >= 300) return { level: "check", note: `unexpected status ${status}` };

  if (marker) return { level: "blocked", note: marker };
  if (expect !== "json" && isTinyScriptOnlyPage(body, bytes)) {
    return { level: "blocked", note: "tiny script-only page (likely a JavaScript bot check)" };
  }
  if (expect === "json" && !contentType.includes("json")) {
    return { level: "check", note: `expected JSON, got ${contentType || "no content type"}` };
  }
  if (expect === "text" && contentType.includes("html")) {
    return { level: "check", note: "robots.txt came back as a web page" };
  }
  if (expect === "html" && !contentType.includes("html")) {
    return { level: "check", note: `expected a web page, got ${contentType || "no content type"}` };
  }
  if (landedElsewhere(requestedUrl, finalUrl)) {
    return { level: "check", note: "redirected to a different page" };
  }
  if (expectNewBalance && !mentionsNewBalance(body)) {
    return { level: "check", note: "page doesn't mention New Balance (built by JavaScript?)" };
  }
  return { level: "ok", note: "" };
}
