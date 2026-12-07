// Answers "may we fetch this address?" from a store's robots.txt, the way Google
// reads it: rules for our own name if any, else the `*` rules; the longest matching
// rule wins; on a tie, Allow wins; no matching rule means allowed. Also reads
// Crawl-delay (Google ignores it, but it's the store asking us to slow down).

type Rule = { allow: boolean; pattern: string; regex: RegExp };
type Group = { agents: string[]; rules: Rule[]; crawlDelaySeconds?: number };

export type RobotsVerdict = { allowed: boolean; rule?: string };
export type RobotsPolicy = { check: (url: string) => RobotsVerdict; crawlDelayMs?: number };

function patternToRegex(pattern: string): RegExp {
  const endsHere = pattern.endsWith("$");
  const body = endsHere ? pattern.slice(0, -1) : pattern;
  const escaped = body
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${escaped}${endsHere ? "$" : ""}`);
}

function parseGroups(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | undefined;
  let previousWasAgent = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (field === "user-agent") {
      // Consecutive User-agent lines share one group of rules.
      if (!current || !previousWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      previousWasAgent = true;
      continue;
    }
    previousWasAgent = false;
    if (field === "crawl-delay" && current && Number.isFinite(Number(value))) {
      current.crawlDelaySeconds = Number(value);
    }
    // An empty Disallow means "nothing is forbidden", so it adds no rule.
    if ((field === "allow" || field === "disallow") && current && value) {
      current.rules.push({ allow: field === "allow", pattern: value, regex: patternToRegex(value) });
    }
  }
  return groups;
}

export function parseRobots(text: string, ourName: string): RobotsPolicy {
  const groups = parseGroups(text);
  const name = ourName.toLowerCase();
  const ours = groups.filter((group) => group.agents.includes(name));
  const chosen = ours.length > 0 ? ours : groups.filter((group) => group.agents.includes("*"));
  const rules = chosen.flatMap((group) => group.rules);
  const delays = chosen.flatMap((group) => (group.crawlDelaySeconds === undefined ? [] : [group.crawlDelaySeconds]));
  const crawlDelayMs = delays.length > 0 ? Math.max(...delays) * 1000 : undefined;

  function check(url: string): RobotsVerdict {
    const { pathname, search } = new URL(url);
    const path = pathname + search;
    if (pathname === "/robots.txt") return { allowed: true };
    let best: Rule | undefined;
    for (const rule of rules) {
      if (!rule.regex.test(path)) continue;
      const longer = !best || rule.pattern.length > best.pattern.length;
      const tieWonByAllow = best && rule.pattern.length === best.pattern.length && rule.allow;
      if (longer || tieWonByAllow) best = rule;
    }
    if (!best) return { allowed: true };
    return { allowed: best.allow, rule: `${best.allow ? "Allow" : "Disallow"}: ${best.pattern}` };
  }

  return { check, crawlDelayMs };
}

/** For a store without robots.txt (404): the standard says everything is allowed. */
export const allowEverything: RobotsPolicy = { check: () => ({ allowed: true }) };
