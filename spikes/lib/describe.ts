// Shared by spikes only: says in one line why a store didn't give us what we asked
// for, with the refusal page's own words (they may say why: rate limit, bot check, ban).

import type { FetchOutcome } from "./polite.ts";

export function describeFailure(outcome: FetchOutcome): string {
  if (outcome.kind === "network-error") return `network error: ${outcome.message}`;
  if (outcome.kind === "redirect-not-followed") return `${outcome.status} redirect to ${outcome.to} (${outcome.reason})`;
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(outcome.body)?.[1]?.trim();
  const wait = outcome.retryAfter ? ` · Retry-After: ${outcome.retryAfter}` : "";
  return `HTTP ${outcome.status}${title ? ` · page title: ${title}` : ""}${wait} · page says: ${visibleText(outcome.body)}`;
}

/** A page's visible text, short. */
export function visibleText(html: string, maxLength = 300): string {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text || "(nothing)";
}
