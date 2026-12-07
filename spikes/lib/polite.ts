// Shared by spikes only: how we ask a store for something. One client per store,
// so pauses and the "stop after refusals" counter belong to that store alone.

export const USER_AGENT = "SizeScout-research/0.1 (+https://github.com/llocans/sizescout)";

export type PoliteOptions = {
  /** Minimum pause between two requests to this store (2 s normally, 10 s for Shopify shops). */
  minGapMs: number;
  timeoutMs?: number;
  /** After this many refusals in a row (403, 429, 5xx, network error) we leave the store alone. */
  maxRefusalsInARow?: number;
};

export type FetchOutcome =
  | {
      kind: "response";
      status: number;
      finalUrl: string;
      redirected: boolean;
      ms: number;
      bytes: number;
      contentType: string;
      body: string;
    }
  | { kind: "network-error"; ms: number; message: string };

export type PoliteClient = {
  get: (url: string, headers?: Record<string, string>) => Promise<FetchOutcome>;
  isStopped: () => boolean;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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
  let lastRequestAt = 0;
  let refusalsInARow = 0;

  async function waitYourTurn(): Promise<void> {
    const waitMs = lastRequestAt + options.minGapMs - Date.now();
    if (waitMs > 0) await sleep(waitMs);
    lastRequestAt = Date.now();
  }

  async function get(url: string, headers: Record<string, string> = {}): Promise<FetchOutcome> {
    if (refusalsInARow >= maxRefusals) {
      throw new Error(`Refusing to ask ${url}: the store refused ${refusalsInARow} times in a row`);
    }
    await waitYourTurn();
    const started = performance.now();
    let outcome: FetchOutcome;
    try {
      const response = await fetch(url, {
        headers: { "user-agent": USER_AGENT, ...headers },
        redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs),
      });
      const buffer = await response.arrayBuffer();
      outcome = {
        kind: "response",
        status: response.status,
        finalUrl: response.url,
        redirected: response.redirected,
        ms: Math.round(performance.now() - started),
        bytes: buffer.byteLength,
        contentType: response.headers.get("content-type") ?? "",
        body: new TextDecoder().decode(buffer),
      };
    } catch (error) {
      outcome = {
        kind: "network-error",
        ms: Math.round(performance.now() - started),
        message: describeError(error),
      };
    }
    refusalsInARow = isRefusal(outcome) ? refusalsInARow + 1 : 0;
    return outcome;
  }

  return { get, isStopped: () => refusalsInARow >= maxRefusals };
}
