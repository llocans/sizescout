# Spikes

Throwaway experiments that answer one question each (M1: which stores can we read?). No tests, no type checking, and app code never imports from here.

Run one with plain Node 26, nothing to install: `node spikes/<name>/spike.ts` (for example `node spikes/probe/spike.ts`).

On GitHub, `.github/workflows/spike.yml` runs `spikes/<name>/spike.ts` on every push to a `spike/<name>` branch. Logs are public: print product data only.

Every request goes through `lib/polite.ts` (honest user agent, pauses, timeout, stop after repeated refusals) and `lib/robots.ts` (skip what robots.txt forbids).
