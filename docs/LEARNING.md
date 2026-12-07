# Learning journal

> Filled in at the end of each milestone by `/finish-milestone`, and any time you learn something worth keeping.
> This is your interview preparation: real examples of what you built, what was hard, and why you chose what you chose.

## Template
### M<n> — <name> (<date>)
- **What I built:**
- **New concepts I learned:** (one line each, in my own words)
- **Hardest part, and how it got solved:**
- **A decision I could defend in an interview:** (link to DECISIONS.md)
- **What I'd do differently:**

---

### M1 — Store check (2026-12-07)
- **What I built:** throwaway spike scripts (plain Node 26, nothing to install) that read New Balance stock per size from online stores. First a probe of 9 stores, run from the laptop and from GitHub Actions. Then full spikes for Boozt (JSON inside its list pages) and Overkill (Shopify `products.json`), a GitHub Actions workflow that runs them on GitHub's servers, and a store comparison that picked the MVP stores ([D-007](DECISIONS.md)).
- **New concepts I learned:**
  - robots.txt: a site's public list of which addresses automated visitors may fetch.
  - Terms of service: the store's contract with visitors; it can forbid scripts even where robots.txt allows the address.
  - User agent: the name a program gives itself; ours says who we are and links to the repo.
  - HTTP status codes: 200 is OK, 403 is refused, 429 is "too many requests", and sometimes a bot check in disguise.
  - Bot checks (Cloudflare): protection that lets a home address through but asks a cloud address to "Enable JavaScript and cookies to continue".
  - JSON inside the page vs a JSON data address: Boozt carries its list data in a `<script>` block; Shopify shops answer `products.json`.
  - GitHub Actions workflow: a YAML file that tells GitHub's servers what to run; ours may only read the code, uses no secrets, and its logs are public.
  - Prices per country: a Shopify shop sets price and VAT from the visitor's address (151.50 € from Latvia, 125.21 € from the US).
- **Hardest part, and how it got solved:** stores blocking scripts. Zalando, Footshop and hhv.de block a plain script from anywhere; Boozt let the laptop through but refused GitHub Actions in 8 of 10 runs, and a slower pace didn't help. Solved by not fighting it: we never disguise the script, so Boozt gets a fallback (a scheduled job on the Mac, M4), and the big blocked stores can only come in through feeds or permission.
- **A decision I could defend in an interview:** [D-007](DECISIONS.md), Overkill + Boozt as the MVP stores. Picked by a number (styles in stock in men's EU 47 and women's EU 42), not a feeling. Boozt stays despite blocking GitHub Actions because it holds most of the stock and the Mac fallback works today. Sportland waits for written permission because its terms forbid scripts ([D-020](DECISIONS.md)).
- **What I'd do differently:** read each store's terms before probing it, not after. Slice 1 probed Sportland before slice 2 found that its terms forbid scripts.
- **Want to understand better:** bot checks: why Cloudflare lets a home connection through but stops a cloud server.
