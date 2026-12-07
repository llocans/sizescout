# M1 — Store check (research spike)

> Created by `/plan-milestone` from `docs/ROADMAP.md`. Approved on: 2026-12-07

## Goal
We know which stores give us New Balance stock per size, from where our collectors will run, and we've picked 2–3 for the MVP by the numbers.

## Done when
- [x] Every candidate store has a filled row in `docs/research/store-check.md` (no "?" left, or "unknown, because …") (slice 2, PR #9)
- [x] 2–3 MVP stores chosen and written down as **D-007**, based on the counts (NB styles in stock in men's EU 47 and women's EU 42) (2026-12-07: Overkill + Boozt)
- [x] Each chosen store has `spikes/<store>/spike.ts` that prints real data (name, style code, size, price, in stock) plus the two counts (PRs #11, #12)
- [x] Each chosen store's spike works from the laptop **and** from GitHub Actions, or, if Actions is blocked, the fallback is chosen and written down (Overkill: Actions 3 of 3; Boozt: fallback = Mac job, D-007)
- [x] Zalando / About You gate: status recorded (replies logged, or a follow-up sent). The gate itself is decided before M3 planning, not in M1. Status 2026-12-07: asked, no reply yet; follow-up on 2026-12-14 if still nothing. The developer counted this as recorded at the M1 finish; the follow-up and the gate moved to PROGRESS → Open threads.

## Approach
- **Claude does the research and writes the spikes; the developer decides** three things: the shortlist, each store's terms-of-service question, and the final pick.
- **Riskiest question first:** "do stores block GitHub Actions?" can knock out any store, and it's cheap to answer for all of them at once. So slice 1 is a probe, before any store-by-store work.
- **Spikes are throwaway.** Plain Node 26 (it runs `.ts` files directly, nothing to install). No Zod, no tests, no type checking: M2 builds the project skeleton, M3 rebuilds the chosen store properly. App code never imports from `spikes/`.
- **Polite, honest requests:** user agent `SizeScout-research/0.1 (+https://github.com/llocans/sizescout)`, at least 2 s between requests to the same store (10 s for Shopify shops, which answered 429 before), only addresses `robots.txt` allows, no logins, stop after repeated errors. We never disguise the script or get around a block.
- **One workflow for all spikes:** `.github/workflows/spike.yml` runs on every push to a `spike/<name>` branch and runs `spikes/<name>/spike.ts`. After it's merged to `main` it also gets a "Run workflow" button (handy for re-checks in M3/M4). It has read-only permissions and uses no secrets. The repo is public, so the log is too: print product data only.
- **Branches:** `spike/<name>` for slices that run code on Actions (ROADMAP M1 asks for this; an M1-only exception to CLAUDE.md's prefixes), `docs/...` for research-only slices.
- **Go-aheads for M1** (the developer's answer, 2026-12-07): Claude may push M1 branches (never `main`), create the `M1` label and issues, and open pull requests without asking each time. Merging: Claude asks "Merge #N?" and, on the developer's yes for that pull request, merges it with `gh pr merge` (developer, 2026-12-07).
- **How we count** (the numbers the decision rests on, D-019):
  - Count **distinct styles** (colorways), not listings, in stock in that size.
  - **Men's EU 47** as the store labels it (NB chart: US 12.5). If a store only shows 46.5 / 47.5, count US 12.5 and note it.
  - **Women's EU 42** (NB women's US 10.5). Unisex styles (`U…` codes) count in both.
  - *Why a women's size at all:* each visitor searches one size, but SizeScout serves both men and women (PLAN §2). A store with lots of big men's sizes may carry almost no big women's sizes. The second number shows which stores help both groups. EU 42 is large and hard to find for women, but still stocked enough to compare stores.
- **Terms of service:** Claude reads each store's terms, quotes the part about automated access (short quote + link + date read), and the developer decides per store at the shortlist step. If a strong store says no, Claude can draft a short permission request for the developer to send.
- **If a store blocks GitHub Actions:** fallbacks in order: (1) its affiliate feed, (2) a scheduled job on the Mac, (3) drop it. For M1, the laptop run already proves the home connection works; the actual `launchd` job is only built in M4, and only if a chosen store needs it.
- **No `pnpm check` in M1**: it doesn't exist until M2. A slice's check is the spike's output on the laptop and in the Actions log.

## Slices
> Each slice is one GitHub issue, one branch and one pull request. Estimate: **3 working sessions** (S1: slices 1–2; S2: slices 3–5; S3: slice 6 if needed + slice 7). Hard stop: **2026-12-14**. What actually takes time: waiting for the developer's decisions, and store replies (which don't block M1).

### Slice 1 — Can stores be reached from GitHub Actions? (probe)  · Issue #1
- **What:** a probe that politely asks each candidate store for `robots.txt`, one New Balance list page that robots.txt allows, and its data address where known (Sportland GraphQL, Shopify `products.json`). For each request it prints: status code, final address after redirects (some stores send US visitors to another country site; Actions runners are mostly in the US), time, size, and whether it looks like a block page. Run it from the laptop and from Actions, compare.
  Candidates: Boozt, Sportland, eapavi.lv, hhv.de, Footshop, Sneakersnstuff, Overkill, Andypola, About You. Stores already known to block (Zalando, Sports Direct, NB EU, BSTN, 43einhalb) aren't probed again.
- **Files / areas:** `spikes/lib/polite.ts` (user agent, pauses, timeout, stop-on-errors; shared by spikes only), `spikes/probe/spike.ts`, `spikes/package.json` (`"type": "module"`, so Node treats the files as modern modules), `spikes/README.md` (5 lines: what spikes are, how to run one), `.github/workflows/spike.yml`, `docs/research/store-check.md` ("Works from GitHub Actions?" column).
- **Tests:** none (throwaway). The check is a green Actions run with readable output.
- **Done when:** the "Works from GitHub Actions?" column is filled for every candidate, with a link to the Actions run, and laptop-vs-Actions differences are noted.
- **Branch:** `spike/probe`

### Slice 2 — Desk research and shortlist  · Issue #2
- **What:** fill in `store-check.md` for every candidate still standing: terms of service (quote + link), robots.txt rules, style code on product pages (example), how sizes are written (EU/US/UK, half sizes, men's/women's/unisex), data source (JSON address / JSON inside the page / plain HTML / needs JavaScript), affiliate program + network + whether a feed covers Latvia, and first counts (men's EU 47, women's EU 42) from the store's own website in the built-in browser. Quick look at big-size shops on the Pretty Big Shoes list that deliver to Latvia; add at most 3 with real NB stock.
  Output: a ranked shortlist of 3–4 stores for spikes, with each store's terms wording ready for the developer's decision.
- **Files / areas:** `docs/research/store-check.md`
- **Tests:** none.
- **Done when:** no "?" left for any candidate (or "unknown, because …"); the developer has approved the shortlist and decided each shortlisted store's terms question (recorded in its notes).
- **Branch:** `docs/m1-store-research`

### Slice 3 — Spike: Boozt  · Issue #3
- **What:** `spikes/boozt/spike.ts` fetches New Balance in men's EU 47 and women's EU 42 and prints name, style code, size, price, in stock, plus the two counts. Boozt's robots.txt forbids `/api/`, so data must come from the pages (JSON inside the page, or HTML). Run on laptop + Actions; compare counts with the website.
- **Files / areas:** `spikes/boozt/spike.ts`, Boozt notes in `store-check.md`
- **Tests:** none. Counts checked by hand against the store's own filtered page.
- **Done when:** spike prints real rows from laptop and Actions (or the fallback is chosen), counts written in `store-check.md`, Actions run linked.
- **Branch:** `spike/boozt`
- *Assumes Boozt passes slices 1–2. If not, this slice takes the next store on the shortlist.*

### Slice 4 — Spike: Sportland  · Issue #4
- **What / files / tests / done when:** as slice 3, for Sportland (Magento shop with a GraphQL data address; note how it writes sizes, it showed 46.5 / 47.5).
- **Branch:** `spike/sportland`
- *Same "next on the shortlist" rule.* 2026-12-07: Sportland waits for written permission, so Overkill (shortlist #2) took this slice (`spike/overkill`, closes #4). If Sportland agrees, its spike becomes slice 5 (#5).

### Slice 5 — Spike: third store from the shortlist  · Issue #5
- **What / files / tests / done when:** as slice 3, for the shortlist's #3 (About You if its terms and data address allow; otherwise the best of eapavi.lv, hhv.de, Andypola…). If the only way in is a real browser (Playwright), that's a new dependency: **ask first**, and it scores lower.
- **Branch:** `spike/<store>`

### Slice 6 — Spike: fourth store (only if the shortlist has 4)  · Issue created only if needed
- As slice 5.

### Slice 7 — Pick the MVP stores  · Issue #6
- **What:** compare the stores in one table (counts, laptop vs Actions, terms decision, style codes, effort); fill in the Decision section of `store-check.md`; write **D-007**; tick the ROADMAP M1 items that are really done; record the Zalando / About You gate status (if no reply by 2026-12-14, Claude drafts a short follow-up for the developer to send); for any chosen store that needs the Mac fallback, write that down for M4.
- **Files / areas:** `docs/research/store-check.md`, `docs/DECISIONS.md` (D-007), `docs/ROADMAP.md`, `docs/research/feed-requests.md`, `docs/PROGRESS.md`
- **Tests:** none.
- **Done when:** the developer has picked the stores, D-007 is written, M1's "Done when" list is met.
- **Branch:** `docs/m1-decision`

## Which agent does what
- **Main chat:** all slices. Research uses the built-in browser, `curl` and web lookups.
- **`code-reviewer`:** once, on slice 1, before its PR. A workflow in a public repo is security-relevant (what triggers it, what it may access, nothing secret printed). Spikes are throwaway, so no review after that.
- **`collector-builder`:** only its "investigate only" run, and only if slice 2 leaves a store's data address unclear (an agent starts from zero, so it costs more than doing it in the chat). Its build run belongs to M3.
- **`test-writer`, `ui-designer`:** not used in M1 (no tests, no screens).

## Risks and unknowns
- **Stores that answer the laptop may block Actions** (cloud addresses get blocked more often than home connections) → fallbacks: feed → Mac job → drop.
- **Actions runners are mostly in the US**: a store may redirect to another country or refuse non-EU visitors. The probe prints the final address; if that's the cause, a country setting in the URL or the Mac fallback.
- **Terms may forbid automated access at most stores** → the shortlist shrinks. The developer decides per store; Claude can draft permission requests.
- **A store needs a real browser** (likely About You) → Playwright is a new dependency: ask first; slower, heavier, more often blocked.
- **Shopify shops rate-limit (429)** → slower pace and fewer requests; if still refused, score low.
- **No style codes at a store** → still fine for brand + size search (D-016); matching gets harder in M4; scores lower.
- **Feed replies take weeks or never come** → the gate stays open; M2 doesn't need it.
- **Very low women's EU 42 counts everywhere** → that's a finding, not a failure; record it.
- **Actions logs are public and kept ~90 days** → print product data only; copy the numbers into `store-check.md`.
- **First push of a workflow file can be refused** if git's saved login lacks GitHub's `workflow` permission (`gh` has it). Fix: `gh auth setup-git`, which makes git use `gh`'s login (asks first, since it changes git's settings).

## New things to learn here
- **robots.txt:** a site's public rules saying which addresses automated visitors may fetch.
- **Terms of service:** the store's contract with visitors; it can forbid automated access even when robots.txt allows it.
- **User agent:** the name a program gives when it asks for a page; ours says who we are and links to the repo.
- **HTTP status codes:** 200 = OK, 301/302 = go elsewhere, 403 = refused, 429 = too many requests.
- **Network tab (browser developer tools):** lists every request a page makes; hidden JSON data addresses show up here.
- **JSON / GraphQL:** JSON is structured data; GraphQL is a single data address where you ask for exactly the fields you want.
- **JSON inside the page:** product data a page carries in a `<script>` block (for example `__NEXT_DATA__` or JSON-LD), readable without running JavaScript.
- **GitHub Actions workflow:** a YAML file telling GitHub's servers what to run and when (here: on every push to a `spike/` branch).
- **Cloud vs home address:** stores trust home internet connections more than data-center ones, so a script can work on the laptop and fail on Actions.
- **Type stripping:** Node 26 runs `.ts` files by deleting the type annotations first; quick, but nothing checks the types.
- **Affiliate network / product feed:** a middleman that gives approved sites a store's product list, in return for links that earn a commission.
- **Style code:** the manufacturer's code for one colorway (`M2002RXD`); the key for matching the same shoe across stores.

## Out of scope
- Real collector code, Zod schemas, tests, database (M3)
- pnpm / monorepo setup, CI, Husky (M2)
- The `launchd` job on the Mac (M4, only if a chosen store needs it)
- Installing Playwright (only with the developer's OK, if a must-have store needs it)
- Joining affiliate networks (needs a live site: M5)
- Saving raw store responses as test fixtures (M3)
- Getting around any block (never)
