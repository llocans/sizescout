// Shared by spikes only: how we ask a store for something. One client per store,
// so pauses, robots.txt rules and the "stop after refusals" counter belong to that
// store alone.

import type { RobotsPolicy } from "./robots.ts";

export const USER_AGENT = "SizeScout-research/0.1 (+https://github.com/llocans/sizescout)";

export type PoliteOptions = {
  /** Minimum pause between two requests to this store (2 s normally, 10 s for Shopify shops). */
  minGapMs: number;
  timeoutMs?: number;
  /** After this many refusals in a row (403, 429, 5xx, network error) we leave the store alone. */
  maxRefusalsInARow?: number;
  maxRedirects?: number;
};

export type FetchOutcome =
  | {
      kind: "response";
      status: number;
      finalUrl: string;
      ms: number;
      bytes: number;
      contentType: string;
      /** A refusing server may say how long to wait (seconds or a date). */
      retryAfter: string | undefined;
      body: string;
    }
  | { kind: "redirect-not-followed"; status: number; to: string; reason: string; ms: number }
  | { kind: "network-error"; ms: number; message: string };

export type PoliteClient = {
  get: (url: string) => Promise<FetchOutcome>;
  /** From now on every request, redirects included, must pass these rules. */
  useRobots: (policy: RobotsPolicy) => void;
  isStopped: () => boolean;
};

/** Time spent on the network, not in our own pauses: that's what the store controls. */
type Stopwatch = { ms: number };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function isRefusal(outcome: FetchOutcome): boolean {
  if (outcome.kind === "network-error") return true;
  return outcome.status === 403 || outcome.status === 429 || outcome.status >= 500;
}

function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  if (error.name === "TimeoutError") return "timed out";
  // Node's fetch hides the real reason (ECONNRESET, ENOTFOUND, …) in `cause`.
  const cause = error.cause;
  if (cause instanceof Error) {
    const code = "code" in cause ? String(cause.code) : "";
    return code ? `${code}: ${cause.message}` : cause.message;
  }
  return error.message;
}

export function createPoliteClient(options: PoliteOptions): PoliteClient {
  const timeoutMs = options.timeoutMs ?? 30_000;
  const maxRefusals = options.maxRefusalsInARow ?? 2;
  const maxRedirects = options.maxRedirects ?? 3;
  let gapMs = options.minGapMs;
  let robots: RobotsPolicy | undefined;
  let lastRequestEndedAt = 0;
  let refusalsInARow = 0;

  // The pause runs from the end of the previous answer, so a slow answer doesn't
  // shorten the gap before the next request.
  async function waitYourTurn(): Promise<void> {
    const waitMs = lastRequestEndedAt + gapMs - Date.now();
    if (waitMs > 0) await sleep(waitMs);
  }

  async function oneRequest(url: string, stopwatch: Stopwatch): Promise<Response> {
    await waitYourTurn();
    const started = performance.now();
    try {
      // "manual": fetch would otherwise follow redirects by itself, without our
      // pause and robots.txt check for the new address.
      return await fetch(url, {
        headers: { "user-agent": USER_AGENT },
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
      });
    } finally {
      lastRequestEndedAt = Date.now();
      stopwatch.ms += performance.now() - started;
    }
  }

  function whyNotFollow(from: string, to: string): string | undefined {
    if (new URL(to).host !== new URL(from).host) return "another site";
    const verdict = robots?.check(to);
    if (verdict && !verdict.allowed) return `robots.txt forbids it (${verdict.rule})`;
    return undefined;
  }

  async function follow(url: string, stopwatch: Stopwatch): Promise<FetchOutcome> {
    const elapsed = () => Math.round(stopwatch.ms);
    let current = url;
    for (let hop = 0; ; hop++) {
      const response = await oneRequest(current, stopwatch);
      const location = response.headers.get("location");
      if (!REDIRECT_STATUSES.has(response.status) || !location) {
        const bodyStarted = performance.now();
        const buffer = await response.arrayBuffer();
        lastRequestEndedAt = Date.now();
        stopwatch.ms += performance.now() - bodyStarted;
        return {
          kind: "response",
          status: response.status,
          finalUrl: current,
          ms: elapsed(),
          bytes: buffer.byteLength,
          contentType: response.headers.get("content-type") ?? "",
          retryAfter: response.headers.get("retry-after") ?? undefined,
          body: new TextDecoder().decode(buffer),
        };
      }
      await response.body?.cancel();
      const next = new URL(location, current).href;
      const reason = hop >= maxRedirects ? `more than ${maxRedirects} redirects` : whyNotFollow(current, next);
      if (reason) return { kind: "redirect-not-followed", status: response.status, to: next, reason, ms: elapsed() };
      current = next;
    }
  }

  async function get(url: string): Promise<FetchOutcome> {
    if (refusalsInARow >= maxRefusals) {
      throw new Error(`Refusing to ask ${url}: the store refused ${refusalsInARow} times in a row`);
    }
    const stopwatch: Stopwatch = { ms: 0 };
    let outcome: FetchOutcome;
    try {
      outcome = await follow(url, stopwatch);
    } catch (error) {
      outcome = { kind: "network-error", ms: Math.round(stopwatch.ms), message: describeError(error) };
    }
    refusalsInARow = isRefusal(outcome) ? refusalsInARow + 1 : 0;
    return outcome;
  }

  function useRobots(policy: RobotsPolicy): void {
    robots = policy;
    // A store's own Crawl-delay wins when it asks for a longer pause than ours.
    if (policy.crawlDelayMs !== undefined) gapMs = Math.max(options.minGapMs, policy.crawlDelayMs);
  }

  return { get, useRobots, isStopped: () => refusalsInARow >= maxRefusals };
}
