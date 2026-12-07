# Progress

> Living status of the project. `/wrap-up` updates it at the end of each session. The session-start hook shows the "Now" section to Claude automatically, so keep it short and current.

## Now
- **Milestone:** M1 — Store check (plan: `docs/plans/M1-store-check.md`, issues #1–#6, label `M1`)
- **Status:** in progress since 2026-12-07; session 1 of 3 done (slices 1–2 merged: PRs #8, #9). Hard stop 2026-12-14. Shortlist: **Boozt, Overkill, Sportland** (only with permission), eapavi.lv as reserve (D-020). Waiting for feed replies from Zalando and About You (sent 2026-12-07)
- **Next step:** **slice 3** (issue #3, branch `spike/boozt`) in a new chat: `spikes/boozt/spike.ts` reads Boozt's NB list pages (JSON inside the page; `/api/` is forbidden) and prints name, style code, size, price, stock + both counts. Run it from Actions several times: one of two probe runs got a Cloudflare 429.
- **Blockers:** none. Sportland's spike waits for its permission (email drafted, not sent yet). M3+ depends on the feed answers (decision gate)

## Open threads
> Things started but not finished, or questions waiting for an answer. Work them in this order.

1. **Sportland permission email: drafted, the developer sends it** (`docs/research/feed-requests.md` §4, in Latvian, to `klientu.serviss@sportland.lv`). Its terms forbid scripts, so no Sportland spike before a written yes. Log the reply in the same file. Issue #2 stays open until this is settled. Meanwhile slice 4 = Overkill; slice 5 = Sportland if it says yes, else eapavi.lv (permission email first, D-020) or nothing.
2. **Feed emails to Zalando and About You: sent 2026-12-07, waiting for replies** (log them in `docs/research/feed-requests.md`). No reply by 2026-12-14 → Claude drafts a short follow-up (M1 slice 7, issue #6). Sports Direct has no email: apply on Partnerize once the M5 preview is live.
3. **Decision gate before M3:** with access → include blocked stores via feeds (note: feeds usually require affiliate links → commercial → Vercel Pro or another host). Without → stores that allow us + one-click pre-filtered links to the blocked stores, or rethink the idea. Options laid out in `scraping-tools.md` §5.
4. **Then discuss** (the developer's list): (a) the developer's own skills/mods that could help, (b) other key things missing or needing attention.
5. **Optional:** `/finish-milestone` for M0 (writes the M0 note in `docs/LEARNING.md`). Skipped so far.

## Session log
> Newest first. 3–6 short lines per session: what was done, what was learned, what's next.

### 2026-12-07 — M1 slices 1–2: probe and shortlist
- Slice 1 (PR #8): `spikes/probe/spike.ts`, shared `spikes/lib/` (polite client, robots.txt reader) and `.github/workflows/spike.yml`. Code review found redirects skipped robots.txt and the pause; fixed. From GitHub Actions (US): Sportland, eapavi.lv, Sneakersnstuff, Overkill work; **Boozt refused 1 of 2 runs** (Cloudflare 429); hhv.de and Footshop block scripts everywhere; About You sends US visitors a different page.
- Slice 2 (PR #9): terms, style codes, sizes, data sources, affiliates and counts in `store-check.md`. Men's EU 47 / women's EU 42: Boozt 31/101, Sportland 27/41, Overkill 4/83, eapavi.lv 7/8, Sneakersnstuff 0/20; Andypola has no NB.
- Learned: NB EU 47 (US 12.5) is a rare half size, with far more stock in 47.5 (idea parked in ROADMAP); women's EU 42 is all unisex models; Sportland's terms forbid scripts, eapavi.lv and Sneakersnstuff need consent. Auto mode blocks `git push` until the developer says yes in chat, despite the M1 go-ahead.
- Decided: store terms per store (D-020); merged branches are deleted without asking (D-021).
- Next: slice 3 (Boozt) in a new chat; the developer sends the Sportland email.

### 2026-12-07 — M1 planned
- `/plan-milestone M1`: 7 slices (probe from GitHub Actions first, then desk research + shortlist, one spike per store, then the pick). Plan in `docs/plans/M1-store-check.md`; issues #1–#6 with label `M1` (slice 6 gets an issue only if the shortlist has 4 stores).
- Developer's choices: store terms decided per store; women's EU 42 counted next to men's EU 47 (D-019); Claude may push M1 branches, create issues and open PRs without asking (merging stays with the developer).
- Learned: `gh`'s login has GitHub's `workflow` permission, but git pushes use the login saved in the macOS keychain. If slice 1's first push of a workflow file is refused, `gh auth setup-git` fixes it. Open threads tidied (finished ones removed; feed emails marked as sent).
- Next: merge PR #7, then slice 1 in a fresh chat.

### 2026-12-07 — Pre-commit check, domain, first push
- Checked every file before going public: no secrets; `.gitignore` now also skips Claude Code's local files; START-HERE removed; D-017 reworded ("developer leads, Claude implements"); city name removed from research notes.
- Found the domain wasn't actually registered yet → bought `sizescout.eu` at Porkbun; owner details hidden in the public WHOIS (.eu shows only a contact email, which can be a separate address).
- Model/effort advice added to the guide. `git init -b main`, first commit, public repo `llocans/sizescout` created and pushed. Next: M1.

### 2026-12-07 — Scraping tools, feed emails, walkthrough M2–M8, M0 prep
- Scraping tools check (`docs/research/scraping-tools.md`): no plugin or library legitimately opens blocked stores; use `fetch` + a small polite-fetch helper. Using the developer's Chrome: research yes, collection no.
- Blocking is wider than Zalando/About You: Sports Direct (Akamai), NB EU, 43einhalb too. Same results without VPN. About You now answers our script (re-test in M1). Sports Direct has an affiliate program with a feed (Partnerize, apply after M5).
- Emails to Zalando and About You sent (contacts checked; rewritten short and plain). Replies log in `docs/research/feed-requests.md`.
- Walkthrough M2–M8 done: pin TypeScript 6.0, GitHub's 60-day schedule shut-off, price history only on change, privacy policy moved to M6.
- Domain bought, private commit email on, folder renamed. Next: git init + public repo + first commit, then M1.

### 2026-12-07 — Milestone walkthrough (M0, M1) + name + store test
- Review 2 applied (D-014–D-017): dev/prod/test databases, Supabase pooler + EU regions, search by brand + size, AI-assisted workflow (developer leads, Claude implements).
- Name decided: **SizeScout**, `sizescout.eu` (D-018); EU trademark search clean. README, root `.gitignore`, light improvement check in `/finish-milestone`.
- CLAUDE.md: Claude does the legwork itself; no padded time estimates.
- Competitor check (`docs/research/competitors.md`): nothing does EU size-first stock search + alerts. Smoke test of 16 stores: Boozt (32 NB men's items in EU 47) and Sportland look strong.
- **Zalando and About You block automated reading** → need their cooperation; decision gate before M3.
- Next: scraping-tools check, then emails, then walkthrough M2–M8 (Open threads 1–5).

### 2026-12-07 — Kit review 2
- Second review: all Review 1 fixes confirmed; new findings applied (full list in `docs/PLAN-CHANGES.md` → Review 2).
- New decisions D-014 – D-017: dev/prod/test databases, Supabase pooler + EU regions, search by brand + size (model optional), AI-assisted workflow (developer leads, Claude implements).
- Roadmap: M1 timebox + fallbacks, M2 settings/region items, M4 model rules, M5 public preview. Root `.gitignore` added; `rm -rf` now asks instead of being blocked.
- Next: rename the folder and finish M0 (START-HERE step 3).

### 2026-12-07 — Kit review
- Reviewed the kit against current docs; applied fixes (full list in `docs/PLAN-CHANGES.md`).
- `/status` is now `/next`; tighter permissions; collector-builder works in two runs.
- New decisions D-008 – D-013: public repo, authorization in code (Drizzle skips RLS), login emails via Resend with the domain in M6, new Supabase keys, Dependabot at M7, simpler monorepo.
- Next: create the real project (START-HERE step 3).

### 2026-12-05 — Planning chat
- Picked the idea: a size-first shoe finder with stock and price alerts.
- Chose the stack (React + TypeScript, Next.js first, Expo later, Supabase, monorepo) and the milestone plan M0–M9.
- Created this starter kit: plan, roadmap, tracking files, Claude Code agents, skills and hooks.
- Next: review the kit in a clean chat, then M0.
