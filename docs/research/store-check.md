# Store check (Milestone 1)

> **Project stopped 2026-12-07 after M1 (D-022 in `docs/DECISIONS.md`).** The findings below are final.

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

Scores: 1 (bad) – 5 (great). **Ease** = how easy it is to read the data. **Size data** = whether stock is shown per size. **Value** = distinct New Balance colorways in stock in **men's EU 47 / women's EU 42**, counted 2026-12-07 (how: see "Desk research" below). This is the number the decision rests on.

| Store | Ease | Size data | Style code? | Bot blocking | Works from GitHub Actions? | robots.txt / terms OK? | Affiliate / feed | Value | Notes |
|---|---|---|---|---|---|---|---|---|---|
| **Boozt** (boozt.com/lv) | 4 | yes: list data gives the sizes in stock per colorway (checked against a product page); product page gives each size as InStock/SoldOut + EAN | **yes**: per colorway in the image file name (`nbau740bs2_…` → `U740BS2`); page title `NBAU9060ASP` (Boozt prefix `NBA` + `U9060ASP`) | none from laptop (4 of 4 runs fine); from Actions a **Cloudflare bot check** (429, "Enable JavaScript and cookies to continue") in 8 of 10 runs | **no**: only 2 of 10 runs got through ([probe run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [spike run 3](https://github.com/llocans/sizescout/actions/runs/47871673196)); a slower pace didn't help (see Boozt notes) | robots: pages OK, `/api/` and `/lv/en/` forbidden (use `/lv/lv/`). Terms: nothing on automated access (Terms of Purchase, read 2026-12-07) | Tradedoubler (Booztlet, Swedish market); Awin per third-party listings (a "Boozt NL" entry marked closed); feeds built with Productsup for 14 markets. Latvia coverage unknown until we can look inside Awin (M5) | **31** / **101** | **Shortlist #1.** Best counts; data inside the pages; spike works from the laptop, **not from Actions**: needs a fallback (slice 7) |
| **Sportland** (sportland.lv) | 3 | yes: sizes in stock and out of stock per product, plus gender | **yes**: SKU `ML373SL2_ATG` = style code + color | none seen | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: GraphQL address not forbidden. **Terms forbid scripts, robots and crawlers** (§12.1 iii) and reuse of content without written approval (§11.1) | none found (programs named "Sportland" on Awin and FlexOffers are other companies, in Italy and the US) | **27** / **41** | **Shortlist #3, only with written permission.** GraphQL data address answers in ~14 s |
| **eapavi.lv** | 2 | yes: stock quantity per size | **yes**, inside the product name (`… New Balance U906038F Zielony`); own SKU is a number | none seen | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: API addresses and multi-filter lists forbidden; brand page OK. Terms: **commercial use of content (incl. product info) needs written consent** (§IX.1); bot rule only about automated orders | owner MODIVO runs Awin programs for CZ, HU, SK, DE; none listed for Latvia | **7** / **8** (EU 47½: 62, EU 41½: 30) | **Shortlist #4 (reserve).** Data sits in JavaScript (`window.__NUXT__`), not plain JSON |
| hhv.de | 1 | yes (EU sizes) | yes in product names (`M2002 REK`) | **JavaScript bot check** on list pages (laptop and Actions); robots.txt gets through | **no**: list page is a bot check, same as on the laptop ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969)) | robots: `/katalog/filter/` forbidden, `/en-LV/…/catalog/…` OK. Terms not read: the store blocks scripts | none found | not counted: blocks scripts | **Out**: a plain script can't read its lists |
| Footshop (footshop.eu) | 1 | not checked | not checked | **blocked**: NB list 403, Cloudflare "Just a moment…" (laptop and Actions) | **no**: same 403 as on the laptop ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969)) | robots: `/api/` and `/graphql/` forbidden. Terms not read: the store blocks scripts | CJ (own page: up to 8%); feed unknown | not counted: blocks scripts | **Out**, unless a CJ feed turns up later |
| Sneakersnstuff (Shopify) | 5 | yes: `available` per size; **US sizes** (women's as `W10`) | **yes**: SKU `U990GR7-4` = style code + size | 429 to `curl`, none to the Node script at 10 s pace | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots OK (`products.json` allowed). Terms: **any use, copying or storing of content needs written consent** unless personal and non-commercial | CJ (active since Oct 2025), Daisycon (EU, USD) | **0** (US 12.5) / **20** (US 13: 16) | **Out for now**: no EU 47 stock and terms need consent. From the US it serves the US shop |
| Overkill (Shopify) | 5 | yes: `available` per size; EU sizes; gender in tags | **yes**: product title is the style code (`U19065IC`); for the few titles that are model names, the code is a tag | 429 to `curl`, none to the Node script at 10 s pace (2 laptop + 3 Actions spike runs) | **yes**: spike 3 of 3 runs complete ([run 1](https://github.com/llocans/sizescout/actions/runs/47879884607), [run 2](https://github.com/llocans/sizescout/actions/runs/47880058338), [run 3](https://github.com/llocans/sizescout/actions/runs/47880207600)); probe 2 of 2 | robots OK (`products.json` allowed). Terms: purchase only; legal notice: no reuse of its images and texts without consent. Nothing on automated reading | Webgains (OVERKILL DE, 8%, third-party listing) | **4** / **84** (EU 47.5: 22) | **Shortlist #2.** Cleanest data; works from Actions; ships to Latvia (offers LAT / €). From the US, prices come without VAT (see notes) |
| Andypola (Shopify) | 5 | yes (Shopify) | — | 429 to `curl`, none to the Node script at 10 s pace | **yes** ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots OK (`/search` forbidden). Terms not read: sells no New Balance | not checked: no NB | **0** / **0**: no New Balance | **Out for NB**: big-size specialist (EU 47–51) selling its own brands; its NB collection and vendor page are 404 |
| Zalando (zalando.lv) | — | — | — | **blocked** (403, even robots.txt) | — | — | — | — | Exclude |
| About You (aboutyou.lv) | 1 | unknown, because the list loads by JavaScript and its data address isn't known yet | unknown, same reason | blocked in smoke test (connection dropped); **re-check and probe 2026-12-07: answers 200** | **unclear**: answers 200, but from the US the page is smaller (196 KB vs 456 KB) and has no New Balance in it ([run 1](https://github.com/llocans/sizescout/actions/runs/47843079969), [run 2](https://github.com/llocans/sizescout/actions/runs/47843703871)) | robots: category + product pages OK, search forbidden, list pages 1–3 only. Terms: purchase only, nothing on automated access | FlexOffers (LT); on .lv only a creator program (no feed) | unknown: the size filter didn't open in the built-in browser; 252 NB men's shoes listed in total | **Gate**: feed reply pending (`feed-requests.md`). Not a spike candidate for now |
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

**Desk research, 2026-12-07** (slice 2). Counts were taken in the built-in browser, the way a shopper browses: each store's own New Balance pages and filters, reading the product data the page already carries. Distinct colorways in stock, per the M1 counting rules (men's EU 47 = NB US 12.5; women's EU 42 = NB women's US 10.5, or US 8.5 for unisex models; unisex counts in both).

| Store | Men's EU 47 | Next size up | Women's EU 42 | Women's models among them | How counted |
|---|---|---|---|---|---|
| Boozt | **31** | — | **101** | **0** (88 unisex, 13 men's models filed under women) | list-page data, all 5 pages of NB shoes per gender |
| Sportland | **27** | — | **41** | **0** (27 unisex, 14 men's) | store's own brand + size filter (checked: every result in stock in that size) |
| Overkill | **4** | EU 47.5: 22 | **83** (spike: 84, see Overkill notes) | **0** (78 unisex, 5 other) | `products.json`, sizes marked available |
| eapavi.lv | **7** | EU 47½: 62 | **8** | **0** | page data, all 5 pages per gender, exact size label |
| Sneakersnstuff | **0** (US 12.5) | US 13: 16 | **20** (unisex US 8.5) | **0** (women's sizes stop at W10) | `products.json`, sizes marked available |
| About You | unknown | — | unknown | — | the size filter didn't open in the built-in browser (the page jumped to the footer each time); 252 NB men's shoes listed |
| Andypola | 0 | — | 0 | — | sells no New Balance |
| hhv.de, Footshop | not counted | — | not counted | — | they block scripts, so they can't be a source without a feed |

What the counts show:
- **EU 47 is a rare half size for New Balance** (US 12.5). Several stores stock far more pairs one step up (EU 47.5 / 47½ = US 13): eapavi.lv 62 vs 7, Overkill 22 vs 4, Sneakersnstuff 16 vs 0. So how SizeScout handles neighbouring sizes will matter a lot for big feet (a question for the size logic in M3, not a decision now).
- **Women's EU 42 means unisex shoes.** No store had a single women's-specific NB model (`W…`) in stock in EU 42; women's models stop at EU 41.5 / US W10. Every result is a unisex model, plus a few men's models that stores file under women.
- **Terms are the real filter.** Of the stores that answer a script, Sportland forbids scripts outright, and eapavi.lv and Sneakersnstuff need written consent to use their content. Boozt, Overkill and About You say nothing about automated reading.
- **Pretty Big Shoes adds no New Balance shop.** Its EU sneaker list holds brands' own shops (Puma, Adidas, Saucony…) and women's specialists; the one big-size multi-brand shop that ships across the EU, Schuhplus, carries no New Balance.

**Verdict:** M1 is viable. The big stores block, as expected, but at least four candidates answer a polite script, two of them strong (Boozt, Sportland).

## Per-store notes

Terms were read on 2026-12-07 in the built-in browser. Quotes are kept short; the link holds the full text.

### Boozt (boozt.com/lv)
- **Data source:** JSON inside the page. A list page (`/lv/lv/new-balance/viriesiem/sportam/apavi`, 80 per page, `?page=N`) carries every colorway with name, price, in-stock flag and the sizes in stock. A product page carries each size as InStock/SoldOut with its EAN barcode. Its `/api/` is forbidden by robots.txt, so pages only.
- **Style code:** yes. Page title `New Balance 9060 (NBAU9060ASP)` = Boozt prefix `NBA` + `U9060ASP`; the same code is in image names and the product data `sku`.
- **Sizes:** EU with halves (46.5, 47, 47.5, up to 49–50), the same numbers New Balance prints. Men's and women's pages are separate; unisex shoes appear in both.
- **Terms:** [Terms of Purchase](https://www.boozt.com/eu/en/customer-service/about-boozt/terms-of-purchase) cover buying only; nothing on automated access or reusing site content.
- **Problems:** from GitHub Actions, one of two probe runs got a Cloudflare 429 on the first request.
- **Spike** (slice 3, `spikes/boozt/spike.ts`, 2026-12-07): reads robots.txt, then every page of NB men's shoes (`/lv/lv/new-balance/viriesiem/sportam/apavi`, 5 pages) and women's shoes (`/lv/lv/new-balance/sievietem/sportam/apavi`, 5 pages): 11 requests. First 2 s apart (about 25 s), now 10 s apart (about 2 minutes) after the pace test below. All NB shoes sit under "sport" (the brand's men's page lists only that section).
  - **Where the data is:** `<script data-js-react-on-rails-store="store">` holds the page's JSON: 80 colorways per page and the paging. Pages are about 250 KB as sent (2–3 MB unpacked).
  - **Sizes in stock:** a colorway's `sizes` list holds only the sizes in stock. Checked against a product page: for all 10 colorways of the NB 740 on the men's list, the list sizes equal the product page's InStock sizes exactly.
  - **Style code:** per colorway it's in the image file name: `nbau740bs2_cblack_vu740bs2bla.webp` → `U740BS2`. All 160 colorways on the first pages had one. (The product page `sku` is the model's code plus the EAN id, so it doesn't name each colorway.)
  - **Link to a colorway:** all colorways of a model share one product address; adding `/<ean_id>` opens that colorway.
  - **Prices:** regular price (`base`), a sale price when reduced (`sale`), and a **click-to-activate discount** (`optin`, "with discount when the offer is activated"): right now most NB shoes show e.g. 120 € → 90 €. Which price SizeScout shows is a question for M3.
  - **Self-check:** the page data also holds the store's own size filter with a count per size, so the spike compares its count with Boozt's.
  - **Laptop (LV), 2026-12-07:** men's EU 47 **31** (9 unisex), women's EU 42 **101** (88 unisex); both equal Boozt's own filter and the slice 2 count. Read 367 of 367 and 389 of 389 colorways; no refusals.
  - **GitHub Actions (US), 2026-12-07, 8 runs** one after another, 16:49–17:04 UTC: 5 at the 2 s pace, then 3 at 10 s. Only 1 of 8 finished; the others got Boozt's Cloudflare 429 page ("Boozt OOPS!"). From the slow runs on, the spike prints the page text: **"Enable JavaScript and cookies to continue"**, a bot check, with no Retry-After (the header that would say how long to wait). After a refusal the spike asks once more (the next search's first page), gets 429 again and stops.

    | Run | What happened | Requests | Men's EU 47 | Women's EU 42 |
    |---|---|---|---|---|
    | [1](https://github.com/llocans/sizescout/actions/runs/47871087879) | 429 on robots.txt (the first request) | 1 | — | — |
    | [2](https://github.com/llocans/sizescout/actions/runs/47871363007) | 429 on men's page 4 | 6 | 29 (3 of 5 pages) | — |
    | [3](https://github.com/llocans/sizescout/actions/runs/47871673196) | **complete, no refusals** | 11 | **31** = filter | **101** = filter |
    | [4](https://github.com/llocans/sizescout/actions/runs/47872061321) | 429 on men's page 5 | 7 | 30 (4 of 5 pages) | — |
    | [5](https://github.com/llocans/sizescout/actions/runs/47872394429) | 429 on men's page 3 | 5 | 19 (2 of 5 pages) | — |
    | [6](https://github.com/llocans/sizescout/actions/runs/47873420265), 10 s | 429 on robots.txt: "Enable JavaScript and cookies to continue" | 1 | — | — |
    | [7](https://github.com/llocans/sizescout/actions/runs/47873737420), 10 s | same | 1 | — | — |
    | [8](https://github.com/llocans/sizescout/actions/runs/47874018673), 10 s | same | 1 | — | — |

  - **Laptop at 10 s:** 31 / 101 again, no refusals, 1 min 46 s.
  - **What it means:** Boozt can't be read from GitHub Actions. Its Cloudflare protection shows cloud addresses a bot check that only a real browser passes, and a slower pace doesn't change that (3 of 3 slow runs refused on the first request). Passing the check would mean disguising the script as a browser, which we don't do. From the laptop Boozt answered every request in 4 of 4 runs (2 probe, 2 spike).
  - **Fallbacks** (the developer picks at slice 7): (1) a **scheduled job on the Mac** (built in M4; works today), (2) **ask Boozt** to let our named script through (Cloudflare lets a site allow a named bot; a short email like Sportland's), (3) a **Boozt feed** via Awin (Latvia unknown; needs the live site from M5), (4) drop Boozt. These can be combined: Mac job now, feed or permission later.

### Overkill (overkillshop.com)
- **Data source:** Shopify `products.json` (`/collections/new-balance/products.json`): every size with `available` true/false and the price. 117 NB products in one answer.
- **Style code:** yes, the product title (`U19065IC`, `BB550HG1 "Syracuse"`); it's also a tag. A few titles are model names (`Gator Run`, `Allerdale`): then the code is the tag that also appears in the product address (`…-gator-run-ugtr5t9-dry-lime` → `UGTR5T9`). The SKU is Overkill's own number.
- **Sizes:** EU with halves (46.5, 47, 47.5, 49); gender in tags (`Men`, `Women`, `Unisex`); kids' sizes in the same collection (EU 22–35, tag `Kids`). One size is written `45.` (a typo for 45).
- **Terms:** [Terms of service](https://www.overkillshop.com/policies/terms-of-service) (updated 24.09.2025) cover buying only. The [legal notice](https://www.overkillshop.com/policies/legal-notice) says reusing its images, videos and texts is "not permitted without the express consent of the author". Nothing on automated reading.
- **Problems:** prices depend on the visitor's country (see the spike). `curl` got 429, the Node script didn't.
- **Spike** (slice 4, `spikes/overkill/spike.ts`, 2026-12-07; Overkill took Sportland's place while Sportland waits for permission): reads robots.txt, the NB collection's `products.json?limit=250&page=1`, and one product page for a price check: 3 requests, 10 s apart, about 20 s. All 117 products come in one answer; a page shorter than 250 is the last, so it never asks for a second one. robots.txt allows all three (`Allow: /`; it forbids only filters, sorting, cart, checkout and account pages). Facts only: it never reads images or descriptions.
  - **Who counts where:** men's = tag `Men` or unisex; women's = tag `Women` or unisex; unisex = a `U…` code or the tag `Unisex`. Kids' products (5, tag `Kids`) are left out. Two products have neither a gender tag nor a U… code (MR530EMA, MR530SG); neither is in stock in these sizes, and the spike lists such products as "not counted" if they are.
  - **Women's EU 42 is 84, not 83.** The extra one is Allerdale (`UADWLWO`, tagged `Men` only). Its title is a model name, so slice 2, judging unisex by the title, didn't see its U… code. By the counting rules unisex counts in both, so 84 is right. All 84 are unisex (U… code or tag Unisex), as slice 2 found.
  - **Prices depend on the visitor's country.** Shopify sets the price from the visitor's address, and `products.json` follows the same rule as the product page. From Latvia: URC562DO costs 151.50 €, and the page says "21% PVN included" (PVN = Latvian VAT). From the US (Actions): 125.21 €, without VAT (151.50 ÷ 1.21 = 125.21). So a collector on Actions reads prices without VAT; to show Latvian prices it has to add 21% or ask the shop for Latvian prices. **Question for M3.**
  - **Sale prices:** `compare_at_price` holds the price before a reduction (U19068G9: 81.35 €, regular 141.34 €, from Latvia).
  - **Laptop (LV), 2026-12-07, 2 runs:** men's EU 47 **4**, women's EU 42 **84**, men's EU 47.5 **22**; no refusals; about 21 s.
  - **GitHub Actions (US), 2026-12-07, 3 runs** one after another, 17:32–17:34 UTC: all complete, no refusals, the same counts as the laptop.

    | Run | Requests | Men's EU 47 | Women's EU 42 | Men's EU 47.5 | URC562DO price |
    |---|---|---|---|---|---|
    | [1](https://github.com/llocans/sizescout/actions/runs/47879884607) (push) | 3 | 4 | 84 | 22 | 125.21 € (no VAT) |
    | [2](https://github.com/llocans/sizescout/actions/runs/47880058338) | 3 | 4 | 84 | 22 | 125.21 € |
    | [3](https://github.com/llocans/sizescout/actions/runs/47880207600) | 3 | 4 | 84 | 22 | 125.21 € |

  - **What it means:** Overkill can be read from GitHub Actions as it stands: 3 small requests a run, no bot check, the cleanest data on the shortlist. Its weak spot is the count: only 4 styles in men's EU 47, but 22 one size up (EU 47.5).

### Sportland (sportland.lv)
- **Data source:** GraphQL data address (`/graphql`, GET). Each product carries the sizes in stock and out of stock, gender and price. Answers take ~14 s.
- **Style code:** yes, SKU = style code + color (`ML373SL2_ATG`).
- **Sizes:** EU with halves (46.5, 47, 47.5).
- **Terms:** [E-commerce terms](https://sportland.lv/e-komercijas-noteikumi-un-nosacijumi) §12.1 (iii): no programs, scripts, robots or crawlers used "lai pārvietotos pa Tīmekļvietni vai pārmeklētu to, vai kopētu saturu" (to browse the site, search it or copy its content). §11.1: third parties may use its content only with prior written approval. **A script needs Sportland's permission.**
- **Problems:** the terms; slow answers.
- **Spike:** only after written permission. Without it, the slice 4 spike moves to the next store.

### eapavi.lv
- **Data source:** JSON-like data inside the page, but as JavaScript (`window.__NUXT__ = function(…)`), not plain JSON: each product lists every size with stock quantity. Its API addresses (`/m-api/` etc.) are forbidden by robots.txt. Pages via `?p=N`, 72 per page.
- **Style code:** yes, inside the product name (`Sneakersy New Balance U906038F Zielony`); the SKU is the shop's own number.
- **Sizes:** EU, in two notations: `46_5` (46.5) and `46_1_2` (46 ½). Most large NB pairs are listed as 46 ½ / 47 ½.
- **Terms:** [Noteikumi](https://eapavi.lv/b/noteikumi) §IX.1 (operator MODIVO.COM S.A., Poland): "satura izmantošana komerciāliem nolūkiem un izplatīšana ir aizliegta" (commercial use and distribution of the content is forbidden) without prior written consent, and "content" includes product information. The only bot rule is about automated ordering.
- **Problems:** data needs JavaScript to read; the terms if SizeScout ever becomes commercial (affiliate links, PLAN §14).
- **Spike:** reserve.

### Sneakersnstuff (sneakersnstuff.com)
- **Data source:** Shopify `products.json`; 85 NB products.
- **Style code:** yes, SKU `U990GR7-4` (style code + size).
- **Sizes:** **US** (men's/unisex `12`, `12.5`, `13`; women's `W10`). EU has to be worked out with NB's chart.
- **Terms:** [Terms of service](https://www.sneakersnstuff.com/policies/terms-of-service): use, "including copying or storing such content", needs prior written consent unless it's for personal, non-commercial use.
- **Why out for now:** 0 in EU 47, and the terms need consent.

### About You (aboutyou.lv)
- **Terms:** [Vispārīgie noteikumi](https://www.aboutyou.lv/visparigie-nosacijumi) cover buying only; nothing on automated access.
- **Data:** the list is built by JavaScript; no data address known. 252 NB men's shoes listed; size counts unknown (see the desk research table).
- **Status:** decision gate before M3 (feed reply). Not a spike candidate unless the feed route opens.

## Shortlist (proposal for the developer)

| # | Store | Men's EU 47 / women's EU 42 | Actions | Terms | Data | Spike |
|---|---|---|---|---|---|---|
| 1 | **Boozt** | 31 / 101 | unreliable (1 of 2) | silent | JSON in pages, EAN | slice 3 |
| 2 | **Overkill** | 4 / 84 (47.5: 22) | yes (spike: 3 of 3 runs) | silent on reading; don't reuse images/texts | `products.json`, cleanest | slice 4 (Sportland waits) |
| 3 | **Sportland** | 27 / 41 | yes | **forbids scripts** | GraphQL, slow | slice 5 (#5), only with written permission |
| 4 | eapavi.lv (reserve) | 7 / 8 (47½: 62) | yes | commercial use needs consent | JavaScript page data | only if one above drops out |

Out for now: Sneakersnstuff (no EU 47 stock, terms need consent), hhv.de and Footshop (block scripts), Andypola (no New Balance), About You (feed gate).

**Terms questions for the developer** (record the answers here):
- **Boozt:** terms silent. Go ahead with polite reading? **Developer, 2026-12-07: go ahead** (pages only, our usual pace).
- **Overkill:** terms silent on reading; legal notice forbids reusing images and texts. Go ahead, showing only name, size, price, stock and a link? **Developer, 2026-12-07: go ahead, facts only** (no images or descriptions; every result links to Overkill).
- **Sportland:** terms forbid scripts. Ask for written permission (Claude drafts the email), or drop? **Developer, 2026-12-07: wants to keep Sportland.** Permission email (`feed-requests.md` §4) sent 2026-12-07; waiting for the reply.
- **eapavi.lv (reserve):** commercial use needs consent. Go ahead while SizeScout is non-commercial, ask first, or drop? **Developer, 2026-12-07: ask first, only if it's needed** (stays reserve; permission email before any spike).

## Comparison (slice 7, 2026-12-07)

The four shortlisted stores side by side. Counts: distinct NB styles in stock (D-019). Laptop and Actions: how many runs got all their data.

| Store | Men's EU 47 / women's EU 42 | Next size up | Laptop | GitHub Actions | Terms (D-020) | Style code | Data and effort per run | What it still needs |
|---|---|---|---|---|---|---|---|---|
| **Boozt** | **31 / 101** | — | yes, 4 of 4 runs | **no**: Cloudflare bot check, 2 of 10 runs got through | go ahead, pages only | yes, from the image file name | JSON inside 10 list pages: 11 requests, about 2 minutes at 10 s | a fallback for Actions: Mac job (M4), Boozt letting our named script through, or a feed |
| **Overkill** | 4 / 84 | EU 47.5: 22 | yes, 2 of 2 | **yes**, 3 of 3 spike runs (and 2 of 2 probe runs) | go ahead, facts only | yes, title or tag | `products.json`: 2 requests, about 10 s; the cleanest data | Latvian VAT: from the US prices come without it (M3) |
| **Sportland** | 27 / 41 | — | yes (probe) | yes (probe, 2 of 2) | **no script without a written yes**; email sent 2026-12-07, no reply yet | yes, SKU | GraphQL, answers take about 14 s | Sportland's written yes |
| eapavi.lv (reserve) | 7 / 8 | EU 47½: 62 | yes (probe) | yes (probe, 2 of 2) | ask first: commercial use needs consent | yes, in the product name | data in JavaScript (`window.__NUXT__`), harder to read | a permission email, then a spike |

## Proposal (Claude, 2026-12-07; accepted by the developer the same day)
- **MVP stores: Boozt + Overkill.** Sportland becomes the third only with its written yes; without one, two stores are within M1's "2–3".
  - **Boozt** has by far the most stock (31 / 101), the reason SizeScout is useful for EU 47 at all. It can't be read from GitHub Actions, so its fallback is the **Mac job** (`launchd`, built in M4; the laptop already works). Asking Boozt to let our named script through can run alongside; a feed can replace the Mac job later.
  - **Overkill** works from GitHub Actions as it stands and has the cleanest data. Few men's EU 47 (4), but 22 one size up and 84 in women's EU 42. It is the natural first collector in M3.
- **Next candidates:** Sportland (needs a written yes), eapavi.lv (needs a permission email first; few exact sizes, 62 in EU 47½).
- **Excluded:** Sneakersnstuff (no EU 47 stock, terms need consent), hhv.de and Footshop (block scripts), Andypola (no New Balance), About You (feed gate), Zalando, Sports Direct, NB EU, BSTN, 43einhalb (block scripts; feeds only).
- **Gate:** Zalando and About You haven't replied (asked 2026-12-07). If still nothing by 2026-12-14, Claude drafts a short follow-up for the developer to send. **Cancelled 2026-12-07:** the project stopped (D-022), so no follow-up.

## Decision
Developer, 2026-12-07; written down as **D-007** in `docs/DECISIONS.md`.
- **MVP stores:** **Overkill** (collector on GitHub Actions, built first in M3) and **Boozt** (collector as a scheduled job on the Mac, M4, because Boozt blocks GitHub Actions).
- **Next candidates:** Sportland (only after a written yes; email sent 2026-12-07, `feed-requests.md` §4), eapavi.lv (permission email first).
- **Excluded and why:** as in the proposal above.
- **Feed gate:** Zalando and About You asked 2026-12-07, no reply yet (`feed-requests.md`). Decided before M3 planning; if still nothing on 2026-12-14, Claude drafts a short follow-up for the developer to send. **Cancelled 2026-12-07:** the project stopped (D-022), so no follow-up.
