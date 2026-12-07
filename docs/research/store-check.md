# Store check (Milestone 1)

> Goal: find out which stores we can get reliable data from, and pick 2–3 for the MVP.
> Test case for every store: **New Balance, men's, EU 47**.
> **Who does what:** Claude does these checks (built-in browser, small scripts, web lookups) and fills in the table. You decide which stores to pick.

## How to check a store
1. Open the store, filter New Balance + size 47.
2. Check whether the store runs on **Shopify** (many smaller sneaker shops do): if `https://<store>/products.json` returns JSON, it lists products with availability per size. It's an unofficial address, so robots.txt and the terms still decide whether we may use it.
3. Open the browser's **developer tools** (right-click → Inspect → **Network** tab), reload, and look for requests that return **JSON** (clean, organized data). That's the store's hidden data address. If it exists, reading it is far easier than reading the page.
4. Open `https://<store>/robots.txt` — the site's rules for automated visitors. Note anything that disallows product or search pages. Skim the store's terms of service for rules about automated access.
5. Look for "affiliate", "partners" or "partner program" in the site footer, or search "<store> affiliate program". An official product feed is the best data source.
6. Note whether pages work without JavaScript, and whether you hit bot checks (CAPTCHAs, "are you human" pages, blocked requests).
7. Check whether products carry the **manufacturer's style code** (for example `M2002RXD`) or only the store's own ID. Without a style code, matching the same shoe across stores is much harder.
8. Write a small spike script in `spikes/<store>/` that prints: name, style code, size, price, in stock yes/no.
9. Run the spike once from a **GitHub Action** too. Many stores block cloud servers even when they allow your laptop, and the real collectors run on GitHub Actions.
10. If GitHub Actions is blocked, try the fallbacks in order: (1) the store's affiliate feed, (2) a scheduled job on your own Mac (`launchd`, home internet address; the Mac must be awake at run time), (3) drop the store. Not a GitHub self-hosted runner: GitHub advises against them on public repos. If a feed's terms require affiliate links, note it: that makes the site commercial (PLAN §14).

**Timebox:** aim for 2–3 working sessions (Claude does the research); hard stop after one week. When time is up, decide with what you know.

## Overview

Scores: 1 (bad) – 5 (great). **Ease** = how easy it is to read the data. **Size data** = whether stock is shown per size. **Value** = how many New Balance styles it has in stock in men's EU 47 (write the number in Notes, plus one women's size). This is the number the decision rests on.

| Store | Ease | Size data | Style code? | Bot blocking | Works from GitHub Actions? | robots.txt / terms OK? | Affiliate / feed | Value | Notes |
|---|---|---|---|---|---|---|---|---|---|
| **Boozt** (boozt.com/lv) | ? | yes | ? | none from laptop; **Cloudflare 429 from Actions** once | **unreliable**: [run 1](https://github.com/llocans/sizescout/actions/runs/47843079969) OK, [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871) refused robots.txt with 429 (Cloudflare) | robots: pages OK, `/api/` and `/lv/en/` forbidden (use `/lv/lv/`); terms ? | ? | **32** NB men's items in EU 47 | Strong candidate. Data must come from pages, not its API. Re-test Actions several times in slice 3 |
| **Sportland** (sportland.lv) | ? | yes (46.5, 47.5) | likely: SKU `H754LLK_BLA` = style code + color | none seen | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: GraphQL address not forbidden; terms ? | ? | ? (1,094 NB products in total) | Strong candidate. Baltic chain; Magento shop with a GraphQL data address (slow: ~14 s per answer, from laptop and Actions) |
| **eapavi.lv** | ? | ? | ? | none seen | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: API addresses (`/m-api/`, `/t-api/`, `/n-api/`) and multi-filter lists forbidden; brand page `/c/viriesu/zimols:new_balance` OK; terms ? | ? | ? | Candidate (Latvian shoe shop) |
| hhv.de | ? | yes (EU sizes) | yes in product names (`M2002 REK`) | **JavaScript bot check** on list pages (laptop and Actions); robots.txt gets through | **no**: list page is a bot check, same as on the laptop ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969)) | robots: `/katalog/filter/` forbidden, `/en-LV/…/catalog/…` OK; terms ? | ? | ? | Weak: a plain script can't read its lists |
| Footshop (footshop.eu) | ? | ? | ? | **blocked**: NB list 403, Cloudflare "Just a moment…" (laptop and Actions) | **no**: same 403 as on the laptop ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969)) | robots: `/api/` and `/graphql/` forbidden | ? | ? | Weak: only via a feed |
| Sneakersnstuff (Shopify) | ? | yes (Shopify) | ? | 429 to `curl`, none to the Node script at 10 s pace | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots OK (`products.json` allowed) | ? | ? | Candidate. From the US it serves the US shop; the laptop is sent to `/en-eu/`, so ask for EU pages directly |
| Overkill (Shopify) | ? | yes (Shopify) | ? | 429 to `curl`, none to the Node script at 10 s pace | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots OK (`products.json` allowed) | ? | ? | Candidate (German sneaker shop) |
| Andypola (Shopify) | ? | yes (Shopify) | — | 429 to `curl`, none to the Node script at 10 s pace | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots OK (`/search` forbidden) | ? | **0**: no New Balance | Big-size specialist (EU 47–51), but sells its own brands: its NB collection and vendor page are 404. Likely out for NB (your call at the shortlist) |
| Zalando (zalando.lv) | — | — | — | **blocked** (403, even robots.txt) | — | — | — | — | Exclude |
| About You (aboutyou.lv) | ? | ? | ? | blocked in smoke test (connection dropped); **re-check and probe 2026-12-07: answers 200** | **unclear**: answers 200, but from the US the page is smaller (196 KB vs 456 KB) and has no New Balance in it (both runs: [run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: category + product pages OK, search forbidden, list pages 1–3 only; terms ? | FlexOffers (LT), LV ? | ? | Re-test in M1. Product list loads by JavaScript (needs Playwright or its data address). See `scraping-tools.md` |
| Sports Direct (sportsdirect.lv) | — | — | — | **blocked** (Akamai; re-check: times out, even robots.txt) | — | — | **Official program with product feed, via Partnerize** | — | Only via feed. See `scraping-tools.md` |
| New Balance EU (official) | — | — | — | **blocked** (403) | — | — | — | — | Exclude unless they have a feed |
| BSTN, 43einhalb | — | — | — | **blocked** (403) | — | — | — | — | Exclude |
| BestSecret | — | — | — | — | — | — | — | — | Members-only, needs login → exclude (we don't log in to read data) |
| Apavi 40+ (apavi40.lv) | — | — | — | — | — | — | — | — | Shop no longer exists (no domain) |

**Smoke test 2026-12-07** (from a laptop, honest user agent `SizeScout-research/0.1`, 3 requests per store, 2 s apart, plus a manual look in the browser for Boozt and Sportland). "Blocked" means the store refused a script that says what it is; we don't disguise ourselves as a browser to get around that. Still open for every candidate: terms of service, style codes, and whether GitHub Actions gets through (needs the repo from M0).

**Re-check without VPN, 2026-12-07** (home connection, same honest script): identical results. Zalando and New Balance EU 403 (Zalando's refusal page names Akamai bot protection); Sports Direct (.lv and lv.sportsdirect.com) resets the connection; 43einhalb 403 on the homepage; About You, hhv.de, Sneakersnstuff and Overkill answer 200; Boozt, Sportland, eapavi.lv, BSTN and Footshop redirect (normal). So the earlier VPN didn't cause the blocks.

**Zalando and About You (the main reason for the project) are closed to automated reading:** Zalando answers 403 even for `robots.txt`; About You cuts the connection before sending anything (checked twice). Getting around that means disguising the script and defeating bot protection: legally risky in the EU (CJEU *CV-Online Latvia v Melons*, C-762/19, 2021: a search site copying another site's database can infringe the database right if it harms the owner's investment), breaks often, and isn't something Claude will build. The legitimate routes are **their cooperation** (affiliate product feeds or permission). Status: an About You affiliate program for Lithuania is listed by FlexOffers (Latvia unknown); for Zalando only the outlet "Lounge by Zalando" shows publisher programs on Awin (contact `affiliate@zalando.de`). Awin-format feeds can carry sizes and stock. **Decision gate before M3** (see ROADMAP M1).

**Probe from laptop and GitHub Actions, 2026-12-07** (slice 1, `spikes/probe/spike.ts`). For each candidate: robots.txt, one New Balance list page robots.txt allows, and the data address where known. Every request (redirects too) is checked against robots.txt first; 2 s between requests to a store, 10 s for Shopify. Two runs each, at the same time from the laptop (Latvia) and from GitHub Actions (US): [Actions run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [Actions run 2](https://github.com/llocans/sizescout/actions/runs/47843703871).

| Store | Laptop (LV), 2 runs | GitHub Actions (US), 2 runs | Difference |
|---|---|---|---|
| Boozt | list page OK | run 1 OK; run 2: **429 on robots.txt** (Cloudflare "Boozt OOPS!" page) | Actions sometimes refused, on the first request, so it's the address, not our pace |
| Sportland | list + GraphQL OK (1,094 NB products) | same | none (GraphQL slow on both: ~14 s) |
| eapavi.lv | list OK | same | none |
| hhv.de | list page = JavaScript bot check | same | none: blocked from both |
| Footshop | list 403 (Cloudflare) | same | none: blocked from both |
| Sneakersnstuff | list + `products.json` OK; sent to `/en-eu/` | list + `products.json` OK; stays on the US shop | country: ask for `/en-eu/` pages directly |
| Overkill | list + `products.json` OK | same | none |
| Andypola | list + `products.json` OK (no NB) | same | none |
| About You | list page 200, 456 KB | list page 200, **196 KB, no "New Balance" in it** | different page for US visitors; what it is stays unknown until slice 5 (it has no title to tell) |

What it means: Sportland, eapavi.lv, Sneakersnstuff and Overkill work from GitHub Actions as they stand. Boozt needs repeated Actions runs in slice 3 to see how often it refuses; if often, the fallbacks apply (feed, then the Mac job). hhv.de and Footshop refuse a plain script from anywhere. About You answers, but sends US visitors something else.

**Verdict:** M1 is viable. The big stores block, as expected, but at least four candidates answer a polite script, two of them strong (Boozt, Sportland).

## Per-store notes

### <Store name>
- **Data source:** hidden JSON address / visible page / official feed
- **Style code available?** (manufacturer code like `M2002RXD`, or only the store's own ID)
- **How sizes are written:** (EU 47 / 47 1/3 / US 12.5 …), and are men's/women's sizes marked?
- **Problems found:**
- **Spike script:** `spikes/<store>/` — works from laptop? yes / no — works from GitHub Actions? yes / no — if not, which fallback works?
- **Feed terms:** (if using an affiliate feed) are affiliate links required?

## Decision
- **MVP stores:** _(2–3)_
- **Next candidates:**
- **Excluded and why:**

→ Copy the decision into `docs/DECISIONS.md` as D-007.
