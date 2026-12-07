# Decision log

> One entry per important decision: what we chose, why, what else we considered, and when to look at it again.
> Never delete old entries. If a decision changes, add a new entry that says "replaces D-00X".

---

### D-001 — React + TypeScript as the core skill
- **Date:** 2026-12-05
- **Decision:** Build everything with React and TypeScript.
- **Why:** React has the most job openings, especially for juniors; one skill covers web (Next.js) and phone (React Native). TypeScript is expected in most jobs.
- **Considered:** Vue (used before, fewer jobs), Angular (mostly big companies, harder start).
- **Revisit when:** never for this project.

### D-002 — Website first, phone app second, in one monorepo
- **Date:** 2026-12-05
- **Decision:** Next.js website in M2–M7; Expo phone app in M8; both in one monorepo sharing `packages/shared`.
- **Why:** One thing at a time, something online early, but structured so the phone app slots in without rework.
- **Considered:** Expo for both web and phone from one codebase (simpler, but a weaker desktop website); two separate projects (duplicated logic).
- **Revisit when:** starting M8.

### D-003 — Supabase (PostgreSQL) + Drizzle ORM
- **Date:** 2026-12-05
- **Decision:** PostgreSQL hosted on Supabase; Supabase Auth for logins; Drizzle for schema, migrations and queries.
- **Why:** PostgreSQL is the industry standard; Supabase gives database + auth on a free tier; Drizzle keeps us able to move to any PostgreSQL host.
- **Considered:** Firebase (different kind of database, less useful for jobs), Prisma (heavier alternative to Drizzle).
- **Revisit when:** the free tier runs out or auth needs change.

### D-004 — No AI features inside the app
- **Date:** 2026-12-05
- **Decision:** The app itself uses no paid AI services. AI is used only to *build* it (Claude Code).
- **Why:** No ongoing costs; the problem doesn't need AI.
- **Revisit when:** a feature clearly needs it and can pay for itself.

### D-005 — English only, Baltic/EU stores first
- **Date:** 2026-12-05
- **Decision:** English interface; start with stores that deliver to Latvia.
- **Why:** Bigger possible audience; the founder can test real stores.
- **Revisit when:** users ask for other languages or regions.

### D-006 — Email alerts before phone notifications
- **Date:** 2026-12-05
- **Decision:** Alerts go by email in the MVP; phone push notifications come with the phone app (M8).
- **Why:** Email works without an app and is much simpler to build first.

### D-007 — MVP stores
- **Date:** 2026-12-07
- **Decision:** The MVP starts with **Overkill** and **Boozt**. Overkill's collector runs on GitHub Actions and is built first (M3). Boozt's collector runs as a scheduled job on the developer's Mac (`launchd`, from the home connection; built in M4), because Boozt's Cloudflare bot check refuses GitHub Actions. **Sportland** becomes the third store only once it agrees in writing; **eapavi.lv** stays reserve (permission first).
- **Why:** By the M1 counts (D-019, men's EU 47 / women's EU 42): Boozt has by far the most stock (31 / 101), and its laptop runs all worked. Overkill (4 / 84, and 22 in EU 47.5) has the cleanest data (Shopify `products.json`) and worked in 3 of 3 Actions runs. Neither store's terms forbid polite reading (D-020). Sportland (27 / 41) and eapavi.lv (7 / 8) need permission first. Comparison table: `docs/research/store-check.md`.
- **Considered:** Dropping Boozt because it blocks GitHub Actions (it is the main source of EU 47 stock, and the Mac job works today). Waiting for Sportland before picking (a yes is uncertain, and two stores meet M1's "2–3"). Reading Sportland despite its terms (ruled out in D-020).
- **Watch out:** the Mac must be awake at Boozt's run times. From a US runner, Overkill's prices come without VAT (125.21 € instead of 151.50 € with Latvian VAT), so M3 decides how to show Latvian prices.
- **Revisit when:** Sportland or eapavi.lv agree; Boozt lets our named script through or a Boozt feed opens (either can replace the Mac job); the Zalando / About You feed gate opens (decided before M3).

### D-008 — Public GitHub repository
- **Date:** 2026-12-07
- **Decision:** The repo is public from the start.
- **Why:** GitHub's free plan only offers branch protection (rulesets) on public repos; private repos need a paid plan. A public repo with clean pull requests and green CI also works as a portfolio. Public repos also get free GitHub Actions minutes.
- **Considered:** Private repo + GitHub Pro (costs money; Pro is free with the GitHub Student Developer Pack); private repo without branch protection (loses the "changes only through pull requests" safety net).
- **Watch out:** never commit secrets (`.env.local` is git-ignored and protected by a hook). Scheduled workflows in public repos are switched off after 60 days with no repo activity.
- **Revisit when:** something in the repo shouldn't be public.

### D-009 — Who may see what: checks in code, row level security as a backstop
- **Date:** 2026-12-07
- **Decision:** All database access goes through Drizzle on the server. Every query on user data (alerts, account) filters by the signed-in user's id in code, with tests. Row level security (RLS: database rules that decide which rows a user may see) is switched **on** for every table with **no** public rules, so Supabase's automatic public API can't read or write anything.
- **Why:** Drizzle connects as the `postgres` role, which has the `BYPASSRLS` flag, so RLS rules would never run for our queries. Relying on them would give a false sense of security. One data path (Drizzle) is simpler to learn and test.
- **Considered:** Using the supabase-js client for user data so RLS applies (two ways to reach the database, more to learn); running Drizzle as a restricted role with the user's token per request (more complex).
- **Revisit when:** the phone app (M8) needs to read user data directly instead of through our server.

### D-010 — Login emails go through Resend; domain bought in M6
- **Date:** 2026-12-07
- **Decision:** Supabase Auth sends its emails through Resend (custom SMTP: the standard way of handing email to a sending service). The domain is bought and verified in M6, not M7. _(Buying moved earlier by D-018; verifying stays in M6.)_
- **Why:** Without custom SMTP, Supabase only delivers auth emails to members of your own Supabase team, with a very low hourly limit. Real users couldn't sign in. Resend needs a verified domain to send to other people.
- **Considered:** Supabase's built-in email (testing only); another email provider (no advantage, Resend is already in the stack).

### D-011 — Supabase's new API keys from day one
- **Date:** 2026-12-07
- **Decision:** Use the `sb_publishable_…` and `sb_secret_…` keys. Don't use the old `anon` / `service_role` keys.
- **Why:** Supabase is retiring the old keys (planned for early 2027). Starting with the new ones avoids a migration later.

### D-012 — Dependabot for dependency updates, from M7
- **Date:** 2026-12-07
- **Decision:** Dependabot (built into GitHub), weekly, with updates grouped into few pull requests. Switched on at launch (M7), not in M2.
- **Why:** No setup or extra app needed. Before launch, a stream of update pull requests is noise while you're learning; after launch, staying patched matters.
- **Considered:** Renovate (more flexible, more configuration).

### D-013 — Simpler monorepo, database setup in M3
- **Date:** 2026-12-07
- **Decision:** No separate `packages/config`: one root `tsconfig.base.json`, one root `eslint.config.mjs`, one Prettier config. Supabase + Drizzle setup moves from M2 to M3, where the first tables are made. Node (`.nvmrc`) and pnpm (`packageManager`) versions are pinned.
- **Why:** Shared config packages are a common source of beginner monorepo trouble and add nothing for one developer. M2 had no tables to migrate. Pinned versions make your computer, CI and Vercel behave the same.
- **Considered:** Keeping `packages/config` (the "big team" setup); dropping Turborepo too (kept: it's ~15 lines of setup and common in job listings).

### D-014 — Separate databases for development, production and tests
- **Date:** 2026-12-07
- **Decision:** Two Supabase projects: **dev** (for building and trying things) and **prod** (the live site). Tests that need a database use **PGlite** (PostgreSQL running inside the test process, no Docker), so they also run in CI. Migrations go to prod **by hand** (`pnpm db:migrate` against the prod address) right after merging a pull request that contains one.
- **Why:** With one database, a bad migration or test data while learning lands on the live site. CLAUDE.md requires tests proving one user can't reach another user's data, and those need a real database. Supabase's free plan allows exactly 2 active projects. Drizzle supports PGlite directly.
- **Considered:** One database for everything (risky); local Supabase in Docker (heavier, more to learn); a test database in the cloud (slow, shared state between test runs).
- **Note:** PGlite is a new dependency: confirm it when M3 starts. The free dev project pauses after a week without use; one click resumes it.
- **Revisit when:** M7 (automate prod migrations with a GitHub Action after merge), or if the 2-project limit gets in the way.

### D-015 — How we connect to Supabase, and where things run
- **Date:** 2026-12-07
- **Decision:** Connect through Supabase's **pooler** (a middle server that hands out database connections), never the direct address. **Session mode** (port 5432) for collectors and migrations; **transaction mode** (port 6543) with `prepare: false` for the website on Vercel. Supabase projects in **Frankfurt**; Vercel functions set to the matching region **`fra1`**.
- **Why:** The direct address only works over IPv6, and GitHub Actions (where the collectors run) only has IPv4. Transaction mode doesn't support prepared statements, so Drizzle's driver must turn them off. Vercel's default region is Washington, D.C. (`iad1`): with a Frankfurt database every query would cross the Atlantic. Frankfurt also keeps EU users' data in the EU (GDPR).
- **Considered:** Supabase's IPv4 add-on (paid plans only).

### D-016 — Search by brand + size; model is an optional filter
- **Date:** 2026-12-07
- **Decision:** The search asks for **brand, men's/women's and size**. Model/series is an optional filter on top. Styles are linked to models by a hand-made list of models with matching rules per brand in `packages/shared/matching` (test-first). Styles that match no model are logged as "unassigned" and still show up in brand + size searches.
- **Why:** People with hard-to-find sizes usually ask "what's in my size?", not "is this exact model in my size?". It also means the first working search (M3) doesn't depend on the hardest part: deciding which model a style code belongs to. New Balance codes are irregular (`M2002RXD`, `U9060…`, `ML574…`, `M990GL6`), so that needs its own rules and tests (M4).
- **Considered:** Model required in every search (the original plan: blocks M3 on model matching, and hides shoes from people who don't have a model in mind).

### D-017 — AI-assisted development: the developer leads, Claude implements
- **Date:** 2026-12-07
- **Decision:** The developer leads the design and decisions and reviews every change; Claude (Claude Code) implements by default. Plans and skills don't assign "write this yourself" tasks. Every change comes with a plain-language explanation, so the developer understands what was built and can defend each choice.
- **Why:** The developer's own choice: the goal is a well-designed, working product built the way modern teams increasingly work, with the developer's effort going into design, decisions, review and understanding rather than typing code.
- **Considered:** One slice per milestone hand-written by the developer (Review 2 suggestion, declined).
- **Revisit when:** the developer says so.

### D-018 — Project name and brand
- **Date:** 2026-12-07
- **Decision:** The name is decided **before** M0 creates the folder and the GitHub repo, and the domain is bought as soon as the name is chosen. This replaces the "domain bought in M6" part of D-010; verifying the domain in Resend stays in M6. Brand basics (logo, favicon, social preview image) are made in M5, together with `docs/DESIGN.md`.
- **Name:** **SizeScout**, domain **`sizescout.eu`** (decided 2026-12-07). EU trademark search ([TMview](https://www.tmdn.org/tmview/), 2026-12-07): no mark named or close to "SizeScout". `.eu` because every `.com` we liked was taken, the product serves EU stores and buyers, and Google treats `.eu` like `.com`. People typing `sizescout.com` by habit land on an unused domain owned by someone else; we accept that.
- **Considered:** SizeHound (more playful, mascot logo), Sizeping (most minimal, alert-first), SizeSpotter (the only name with a free `.com`). Dropped: Sizly (too close to the existing sizing company Sizely), Oddsize ("odd sizes" means mismatched pairs in shoe shops), Rarefit (reads as fitness).
- **Brand starting point for M5:** minimal and calm. A lowercase two-tone wordmark (`size` + `scout`), one simple icon (binoculars) in a rounded square that also works as the favicon and app icon, one accent color.
- **Why:** The name ends up in the folder, the repo, the code's package names and the domain. Changing it later is tedious, and a good domain can be taken while we build. Nothing in the plan covered the name or a logo before.
- **How to check a name:** says what the product does, still works if we add clothing later, easy to spell after hearing it, domain free (`.eu` fits an EU product; `.com` is mostly taken), no existing product with that name, no clash in an EU trademark search ([TMview](https://www.tmdn.org/tmview/)). No shoe-brand names in our name or logo.

### D-019 — How M1 judges stores
- **Date:** 2026-12-07
- **Decision:**
  - **The numbers:** for each store, count the **distinct New Balance styles** (colorways, not listings) in stock in **men's EU 47** (NB: US 12.5) and **women's EU 42** (NB women's: US 10.5). Unisex styles count in both. If a store only labels 46.5 / 47.5, count US 12.5 and note it.
  - **Terms of service:** Claude quotes each store's wording on automated access (short quote, link, date read); the developer decides **per store**. No blanket rule.
  - **Honest requests:** user agent `SizeScout-research/0.1 (+https://github.com/llocans/sizescout)`, at least 2 s between requests to one store, only addresses robots.txt allows, no logins.
  - **Where spikes run:** on the laptop and on GitHub Actions, through one workflow (`.github/workflows/spike.yml`) that runs `spikes/<name>/spike.ts` on every push to a `spike/<name>` branch.
- **Why:** The store choice should rest on a number, not a gut feeling (ROADMAP M1). Each visitor searches one size, but SizeScout serves men and women; a store strong in big men's sizes can be weak in big women's sizes, so we count one hard size of each. Store terms vary too much in wording and strength for one fixed rule; the developer wanted to judge each one. Counting styles rather than listings matches what a visitor sees as "different shoes".
- **Considered:** Treating any "no automated access" clause as a no (safest, but could rule out most stores before we know their value); letting robots.txt alone decide (more legal risk); counting men's sizes only (hides how a store serves women); women's EU 43 (counts near zero everywhere, hard to compare) or EU 41.5 (too easy to find to say much).
- **Revisit when:** slice 7 of M1 picks the stores (D-007), or if the counts turn out to be near zero everywhere.

### D-020 — Store terms: decided per store for the M1 shortlist
- **Date:** 2026-12-07
- **Decision:** Shortlist for the M1 spikes: **Boozt** (go ahead, pages only), **Overkill** (go ahead, facts only: name, size, price, stock and a link; no images or descriptions), **Sportland** (kept, but no script before Sportland agrees in writing; permission email drafted), **eapavi.lv** as reserve (ask permission first, only if a store above drops out). Out for now: Sneakersnstuff, hhv.de, Footshop, Andypola, About You (feed gate).
- **Why:** Boozt's and Overkill's terms say nothing about automated reading (Overkill's legal notice only forbids reusing its images and texts). Sportland's e-commerce terms (§12.1 iii) explicitly forbid scripts, robots and crawlers; reading anyway would be a knowing breach (they can block us any time; EU database-right risk, C-762/19), and hiding the script is ruled out (D-019). eapavi.lv's terms (§IX.1) need consent for commercial use of its content. Counts and quotes: `docs/research/store-check.md`.
- **Considered:** Reading Sportland openly despite its terms (the developer asked whether it could be done safely: not by any technique; the only safe route is permission). Dropping Sportland (it has the second-best counts and works from GitHub Actions, so worth asking).
- **Revisit when:** Sportland or eapavi.lv answer, or slice 7 picks the MVP stores (D-007).

### D-021 — Claude deletes merged branches without asking
- **Date:** 2026-12-07
- **Decision:** When a branch is merged into `main` and won't be used again, Claude deletes it locally and on GitHub without asking. Branches with unmerged work, or an unclear future, still need the developer's OK. Pushing and merging stay as before (ask; M1 branches may be pushed without asking).
- **Why:** The developer's instruction: merged branches are clutter, and asking each time adds nothing.
- **Considered:** Keeping CLAUDE.md's "ask before deleting branches" for every branch.

### D-022 — The project stops after M1
- **Date:** 2026-12-07
- **Decision:** SizeScout stops here. No M2, not even as a smaller version or a learning exercise.
- **Why:** The idea only works if the big stores are in it: that's where people in the Baltics buy shoes and where the stock in rare sizes is. Zalando, About You and Sports Direct block automated reading, and Sportland's terms forbid it. Getting their feeds would need a brand-new solo site to be approved by big retailers' affiliate programs, which is unrealistic. What's left (Boozt from the Mac, Overkill with 4 styles in EU 47) gives nobody a reason to use it over Boozt's own size filter. The developer doesn't want to build a product with no real use.
- **Considered:** Waiting for the feed replies; a smaller tool with the readable stores plus pre-filtered links to the big ones; many small Shopify shops; building it only to learn. All rejected: none brings back the "check every store" promise the idea depends on.
- **Revisit when:** a big store offers real access to its stock data. Not expected.
