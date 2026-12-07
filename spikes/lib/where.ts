// Shared by spikes only: says where a run happens, so laptop and Actions logs can be
// compared. Only the country code, never the address: it explains country redirects.

import { USER_AGENT } from "./polite.ts";

export async function whereAreWe(): Promise<string> {
  const place = process.env.GITHUB_ACTIONS === "true" ? "GitHub Actions" : "laptop";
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
