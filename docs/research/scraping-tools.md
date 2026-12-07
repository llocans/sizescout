# Scraping tools, services and data feeds — what fits SizeScout?

> Open thread 1 (2026-12-07). Question: can existing scraping skills, agents, libraries or services solve the "big stores block us" problem, or make collecting from the stores that allow us easier?
> Short answer: **no tool legitimately opens the blocked stores; their affiliate feeds might.** For the stores that allow us, we need very little tooling.

## 1. The problem is bigger than Zalando and About You

The 2026-12-07 smoke test (`store-check.md`) and a re-check the same day show that **most big general shops refuse an honest script**:

| Store | Smoke test | Re-check 2026-12-07 | What's in the way |
|---|---|---|---|
| Zalando | 403, even `robots.txt` | 403 on `robots.txt` | Bot protection refuses any non-browser |
| **Sports Direct** (sportsdirect.lv / .com) | connection refused | **times out** (no answer at all, even `robots.txt`) | Akamai bot protection (the domain points to an Akamai edge server); it silently drops scripts |
| New Balance EU (official) | 403 | 403 on `robots.txt` | Bot protection |
| BSTN, 43einhalb | 403 on product pages | `robots.txt` answers 200 | Product pages blocked, the rules file isn't |
| Footshop | NB list 403 | `robots.txt` 200 | Partly blocked |
| **About You** | connection dropped | **now answers 200** (robots.txt, homepage, category pages) | See below: maybe not closed after all |

**New evidence on About You:** today `robots.txt`, the homepage and the category page (women's shoes filtered to New Balance) all answered `200` to our honest user agent, with 2-second gaps. Its `robots.txt` allows category (`/c/…`) and product (`/p/…`) pages, forbids internal search and some filters, and allows only pages 1–3 of a list. Catch: the product list isn't in the HTML; JavaScript loads it after the page opens. So reading it needs either a real browser (Playwright) or the data address the page calls, and we still have to read About You's terms of service. The earlier "connection dropped" may have been a temporary block. **Re-test properly in M1** (spike + GitHub Actions run) before treating About You as closed.

So the honest picture: **the open stores are mid-sized and specialist shops** (Boozt, Sportland, eapavi.lv, hhv.de, Shopify sneaker shops). Most big general shops are behind commercial bot protection (Akamai, and similar services elsewhere). That's a product question as much as a technical one; see section 5.

## 2. Claude Code plugins and skills found

Searched the plugin catalog (scraping, crawler, browser automation, product data) and the skills catalog. No skills matched; these plugins came up:

| Plugin | What it does | Cost | Fits our rules? |
|---|---|---|---|
| **Bright Data** | Scrape pages, ready-made extractors for big sites, proxy network, "Web Unlocker" | Paid per request / GB | **No** for blocked stores: its selling point is bot-detection and CAPTCHA bypass. Not needed for open stores |
| **Firecrawl** | Turn a page into clean text/JSON; crawl, map, monitor | Free tier, then about $16–99+/month by credits | Not needed. Uses proxies/stealth on its paid tiers; our stores give JSON already. Possibly handy for one-off research, but Claude already has `curl` + the built-in browser |
| **Apify** | Marketplace of ready-made scrapers ("Actors"), including Zalando scrapers by third parties | Free credits, then pay per use | **No** for blocked stores: a third party evading Zalando's block is still evasion, and our site would be built on it. Its open-source library Crawlee is a separate matter (section 3) |
| **Olostep**, **HasData** | Hosted scraping APIs with "anti-bot handling and proxy rotation" | Paid | **No**, same reason |

**Conclusion:** none of these is worth installing. Their main value is getting past blocks, which is exactly what we've decided not to do; for the open stores they add a paid outside service and a point of failure for no gain.

## 3. Libraries (code we'd run ourselves)

| Library | Language | What it does | Fits? |
|---|---|---|---|
| **Built-in `fetch`** (Node 26) | TS | Plain web requests | **Yes, default.** Enough for JSON addresses (Sportland GraphQL, Shopify `products.json`) |
| **Playwright** | TS | Drives a real browser | **Yes, already in the stack** (for tests). Use only for a store whose data appears only after JavaScript runs (maybe About You). A real browser with an honest user agent is fine; disguising it ("stealth" plugins) is not |
| **Crawlee** (by Apify, open source) | TS | Crawling framework: request queue, retries, rate limits, `robots.txt` checking (`RobotsTxtFile`), switches between plain HTTP and browser | **Good fit later, not now.** It's TypeScript and handles politeness well. But for 3–5 stores with JSON addresses it's more machinery than we need, and it also ships fingerprint/proxy features we wouldn't use. Revisit if we pass ~5 stores or need crawling of many pages (new dependency → ask first) |
| **cheerio** | TS | Reads HTML like jQuery | Yes if a store only offers HTML pages (Boozt may). Small, common in job listings. Ask before adding (M3) |
| **robots-parser** (or Crawlee's `RobotsTxtFile`) | TS | Answers "may I fetch this URL?" from a `robots.txt` file | Yes: a tiny helper so every collector checks robots.txt in code, not by hand. Ask before adding (M3) |
| **Crawl4AI**, **Scrapling** | Python | AI-friendly crawling; Scrapling "adapts" when a page layout changes and has a `StealthyFetcher` to bypass Cloudflare | **No.** Wrong language for our TypeScript monorepo, and Scrapling's stealth part is evasion. Its "adapts to layout changes" idea is nice, but our parser tests against saved fixtures already catch layout changes |

**Recommendation:** start M3 with `fetch` + Zod + a tiny shared "polite fetch" helper (robots.txt check, 2-second gap per store, honest user agent, retries with back-off). Add `cheerio` only for an HTML-only store, Playwright only for a JavaScript-only store. This is less code to learn, and every line is ours to explain in an interview.

## 4. Official data feeds: the legitimate way into blocked stores

Big retailers give product data to **affiliates** (sites that send them buyers for a commission) through affiliate networks. A feed is a file (CSV/XML) or an API with every product, refreshed regularly.

| Store | Program found | Network | Product feed? |
|---|---|---|---|
| **Sports Direct** | Official "Sports Direct Affiliate Programme" page: lists a "regularly updated product feed" | **Partnerize** (apply there) | Yes (per their page). Covers sportsdirect.com; whether it includes the Latvian shop is a question to ask |
| **About You** | Official: only a creator program on aboutyou.lv (`affiliate.creator@aboutyou.com`, discount codes, no feed). Third-party listings: aboutyou.lt on FlexOffers | own / FlexOffers | Unknown |
| **Zalando** | Only "Lounge by Zalando" / "Privé" (outlet) on Awin, contact `affiliate@zalando.de`; no public program found for the main shop. Zalando's "Partner Program" is for *sellers* on Zalando, not for us | Awin (Lounge) | Unknown for the main shop |
| **Boozt** (already open to us) | Programs listed on Tradedoubler and Webgains; Boozt builds partner feeds with Productsup | Tradedoubler / Webgains | Probably; would be cleaner than reading pages |

**Do feeds have per-size stock?** Often yes: Awin's feed format has a fashion `size` field plus `in_stock` / `stock_quantity`, and the Google-Shopping-style format used by most networks lists **each size as its own row** (grouped by `item_group_id`) with `availability`. Whether a given store fills those in per size is exactly what the emails must ask.

**Catches to know about:**
- **Approval needs a real site.** Networks usually want a live site with content before they approve a publisher. Our M5 public preview could serve as that.
- **Feeds usually require affiliate links**, which makes the site commercial. Vercel's free (Hobby) plan doesn't allow commercial use (PLAN §14), so that means Vercel Pro (about $20/month) or another host. Decide at the gate.
- **Freshness:** feeds are often refreshed once a day, not every few hours. Alerts from feed stores would be slower.
- **Partnerize/Awin publisher sign-up** needs a company or sole-trader details and payout info in some countries: the developer's job, not Claude's.

## 5. What this means for the decision gate (before M3)

1. **Stores that allow us** (Boozt with 32 NB men's items in EU 47, Sportland, eapavi.lv, hhv.de, Shopify specialists, maybe About You): read directly with plain `fetch`, politely. These give a working product on their own.
2. **Stores that block us** (Zalando, Sports Direct, NB official, BSTN, 43einhalb): only through their affiliate feeds. Emails go to **Zalando and About You** now; **Sports Direct** has no email, so we apply on Partnerize once the site is live (`feed-requests.md`).
3. **Everything else:** one-click links to the store's own size-filtered search page (no data copied, nothing collected).

**Not an option:** stealth browsers, rotating residential proxies, CAPTCHA solving, or paying a service that does those for us. Reasons: the stores have said no in the clearest technical way they can; EU database right (CJEU *CV-Online Latvia v Melons*, C-762/19) puts a site that re-uses another site's database at risk; it breaks constantly; and Claude won't build it.

## 6. Using the developer's own Chrome (or Claude's built-in browser) for blocked stores

Asked 2026-12-07: could Claude in Chrome (Claude driving the developer's real Chrome, with its cookies and home internet address) read the stores that refuse scripts?

| Use | Verdict | Why |
|---|---|---|
| **One-off research**: look at a few pages by hand-like browsing, e.g. count NB men's EU 47 items on Zalando to see whether chasing its feed is worth it | **Fine** | Same as a person browsing. Low volume, no copying of the database, nothing stored for the site |
| **Regular collection**: open the store every few hours, read stock and prices, put them in our database | **No** | It's the same evasion in a different coat. The store's bot protection exists to stop automated reading; a real browser with a real person's cookies and home address is the best possible disguise. Same EU database-right risk (C-762/19), and Claude won't build it |

Even setting the rules aside, it wouldn't work well as a collector:
- **Your account and home internet address take the hit.** If the store spots it, it blocks your IP or your shopping account, not a throwaway server.
- **It only runs while your Mac is on, awake and Chrome is open**, and it can't run on GitHub Actions.
- **It's slow and expensive**: an AI agent reading pages costs far more per page than a script, and a size search touches many pages.
- **It breaks whenever the page changes**, with no saved data address to fall back on.

**Where the user's own browser does fit legitimately:** the "one-click link" option in §5. SizeScout sends the user to the store's own size-filtered page, and *their* browser does the looking.

## Sources
- Plugin catalog search in Claude Code (Bright Data, Firecrawl, Apify, Olostep, HasData), 2026-12-07
- Sports Direct affiliate page: [sportsdirect.com/creator](https://www.sportsdirect.com/creator) (read in the built-in browser; "apply via Partnerize")
- Sports Direct programs per country: [FlexOffers FR](https://www.flexoffers.com/affiliate-programs/sports-direct-fr-affiliate-program/), [affi.io](https://affi.io/m/sports-direct)
- Zalando: [Partner Program (for sellers)](https://partner.zalando.com/partnership/partnership-models), [Lounge by Zalando on Awin](https://ui.awin.com/merchant-profile-terms/11518)
- Boozt: [Tradedoubler directory](https://directory.tradedoubler.com/en/programs/320128-Booztlet), [Productsup case study](https://www.productsup.com/customers/boozt-fashion/)
- Feed formats: [Awin column descriptions](https://help.awin.com/developers/docs/hosting-feeds), [Awin enhanced feeds](https://developer.awin.com/docs/enhanced-feeds-column-descriptions), [Adtraction feed spec](https://adtraction.com/feed.htm)
- Libraries: [Crawlee JS](https://crawlee.dev/js), [Crawlee `RobotsTxtFile`](https://crawlee.dev/js/api/next/utils/class/RobotsTxtFile), [Scrapling docs](https://scrapling.readthedocs.io/), [Firecrawl vs Crawl4AI](https://www.firecrawl.dev/alternatives/firecrawl-vs-crawl4ai) (vendor-written; prices mid-2026)
- Own checks: `curl` with user agent `SizeScout-research/0.1`, 2 s between requests, 2026-12-07
