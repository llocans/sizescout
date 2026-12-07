# Progress

> Living status of the project. `/wrap-up` updates it at the end of each session. The session-start hook shows the "Now" section to Claude automatically, so keep it short and current.

## Now
- **Milestone:** M1 — Store check (plan: `docs/plans/M1-store-check.md`, issues #1–#6, label `M1`)
- **Status:** in progress since 2026-12-07. Plan approved; timebox 3 working sessions, hard stop 2026-12-14. Waiting for feed replies from Zalando and About You (sent 2026-12-07)
- **Next step:** merge the `docs: plan M1` pull request, then **slice 1** (issue #1, branch `spike/probe`) in a new chat: can the candidate stores be reached from GitHub Actions?
- **Blockers:** none. M3+ depends on the feed answers (decision gate)

## Open threads
> Things started but not finished, or questions waiting for an answer. Work them in this order.

1. ~~Check web-scraping skills, agents and libraries~~ **Done 2026-12-07** → `docs/research/scraping-tools.md`. No plugin or library legitimately opens the blocked stores; plain `fetch` + a small polite-fetch helper is enough for the open ones. New: Sports Direct has an official affiliate program with a product feed (Partnerize); About You answered our script on re-check (re-test in M1).
2. **Emails ready** → `docs/research/feed-requests.md` (contacts checked 2026-12-07). **Developer: send the Zalando and About You emails.** Sports Direct has no email: apply on Partnerize once the M5 preview is live.
3. **Decision gate before M3:** with access → include blocked stores via feeds (note: feeds usually require affiliate links → commercial → Vercel Pro or another host). Without → stores that allow us + one-click pre-filtered links to the blocked stores, or rethink the idea. Options laid out in `scraping-tools.md` §5.
4. ~~Milestone walkthrough~~ **Done 2026-12-07** (M0–M8; see `docs/PLAN-CHANGES.md` → Walkthrough notes).
5. **Then discuss** (the developer's list): (a) the developer's own skills/mods that could help, (b) other key things missing or needing attention.
6. ~~Developer's actions~~ **Done 2026-12-07:** private commit email on; `sizescout.eu` bought at Porkbun (owner details hidden in the public WHOIS). M0's git/GitHub part done the same day.

## Session log
> Newest first. 3–6 short lines per session: what was done, what was learned, what's next.

### 2026-12-07 — M1 planned
- `/plan-milestone M1`: 7 slices (probe from GitHub Actions first, then desk research + shortlist, one spike per store, then the pick). Plan in `docs/plans/M1-store-check.md`; issues #1–#6 with label `M1` (slice 6 gets an issue only if the shortlist has 4 stores).
- Developer's choices: store terms decided per store; women's EU 42 counted next to men's EU 47 (D-019); Claude may push M1 branches, create issues and open PRs without asking (merging stays with the developer).
- Next: merge the plan PR, then slice 1 in a fresh chat.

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
