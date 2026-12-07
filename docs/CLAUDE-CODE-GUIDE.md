# Working with Claude Code — guide for this project

> How to get the most out of Claude Code: good habits, tricks, and ready-to-use prompts.
> Not a coach for every step. Skim it once, then come back when something feels slow or messy.

---

## 1. The one idea that explains most tips: context

**Context** is Claude's working memory: everything in the current chat (your messages, files it read, command output). It's large but limited, and:
- the fuller it gets, the worse the answers get, and the faster you use up your plan's limits
- old, unrelated things in it confuse new tasks

So:
- **One task = one chat.** Finished a feature? Start a new chat (or `/clear`) for the next one.
- **Don't paste huge logs.** Paste the relevant 20 lines, or save the log to a file and point Claude to it.
- **Let agents do side research.** An agent works in its *own* context and only brings back the answer.
- **Long chat getting slow or confused?** `/compact` shrinks it to a summary. Better still, `/wrap-up` and start fresh. `PROGRESS.md` and the session-start hook carry the important parts over.

---

## 2. What's what in Claude Code

| Thing | What it is | Where in this project |
|---|---|---|
| **CLAUDE.md** | Rules Claude reads at the start of every chat | `CLAUDE.md` |
| **Plan mode** | Claude researches and writes a plan but **can't change files** until you approve | Mode picker in the app, or `Shift+Tab` in the terminal version |
| **Skills** | Saved routines you start with `/name` | `.claude/skills/` |
| **Agents** (subagents) | Specialist helpers with their own instructions and context | `.claude/agents/` |
| **Hooks** | Scripts that run automatically at set moments (chat start, before/after a file edit) | `.claude/hooks/` + `.claude/settings.json` |
| **Permissions** | Which commands Claude may run without asking, and which never | `.claude/settings.json` |
| **MCP servers** | Plug-ins that give Claude new tools (for example: read your database) | `.mcp.json` (optional, later) |

### How it all fits together

```
 Start of chat ──► session-start hook shows milestone + git state
       │
       ├─ new milestone?  plan mode ► /plan-milestone M<n> ► approve ► plan file + issues
       ├─ building?       one slice per chat ► agents help ► /check ► code-reviewer ► PR
       ├─ small bug?      describe it ► fix on a fix/ branch ► /check ► merge
       │
 End of chat ───► /wrap-up (progress notes, commit)
 End of milestone ► /finish-milestone (verify, learning note, what's next)

 Always on: CLAUDE.md rules · protect-files + format hooks · git hooks · CI on every PR
```

---

## 3. Plan mode — when and how

**Use it for:** every milestone start, any feature touching more than ~3 files, anything you're unsure how to approach.
**Skip it for:** small bug fixes, renaming, text changes.

How:
1. Switch to plan mode.
2. Describe the goal and constraints, or run `/plan-milestone M<n>`.
3. **Read the plan properly.** Ask "why this way?", "what's the simplest version?", "what could go wrong?". This is where you learn the most and where mistakes are cheapest to fix.
4. Approve → Claude builds.

**Model and effort** (checked 2026-12-07; pick both in the app's model picker):
- **Everyday building:** Claude Opus 5.5 at **high** effort. This is your current setting, keep it.
- **Milestone planning and hard bugs:** Opus 5.5 at **xhigh**, or Claude Fable 5.2 (the most capable model) at **high**. Fable costs about twice as much per token as Opus 5.5, so it uses your limits faster: switch back after planning.
- **Small edits and questions:** Opus 5.5 at **medium**, or Claude Sonnet 5.5.
- Effort levels go `low` → `medium` → `high` → `xhigh` → `max`. Higher means more thinking, better on hard problems, slower and more usage. `max` is rarely worth it.
- The `code-reviewer` and `test-writer` agents run on Sonnet 5.5 (`model: sonnet`) to save usage; the other agents use whatever model the chat uses.

---

## 4. Writing good requests

Good requests have: **goal + where + limits + how to check.**

> ❌ "make the search better"
> ✅ "On the results page (`apps/web/src/features/search/`), sort in-stock offers by price, cheapest first. Don't change the database queries. Add a test for the sorting. Run `pnpm check` when done."

Tricks:
- **Point at files** with `@path/to/file` instead of describing them.
- **Paste the exact error message** and say what you did before it happened.
- **Screenshots** for UI problems: drag them into the chat.
- **Ask for options first** when unsure: "Give me 2–3 ways to do X with pros and cons, don't build yet."
- **Say what *not* to touch**: "only change files in `packages/shared/sizes`".
- **Test first for logic**: "Write failing tests for EU→US size conversion for New Balance first, show me, then make them pass."

---

## 5. Ready-to-use prompts

**Start a session**
> /next

**Start a milestone** (in plan mode)
> /plan-milestone M3

**Build a slice**
> Let's do slice 2 from docs/plans/M3-first-slice.md (issue #14). Create the branch, build it, run /check, then summarize what you did in plain words.

**Fix a bug**
> Bug: searching size 47 shows a shoe that's only in 46. Steps: [..]. Expected: [..]. Find the cause first and explain it before fixing. Add a test that would have caught it.

**Understand code** (your learning time)
> Explain @packages/shared/sizes/convert.ts like I'm a junior developer: what each part does, why it's built this way, and what an interviewer might ask about it.
>
> (You also have the `paskaidro` skill for line-by-line explanations in Latvian.)

**Review before merging**
> Use the code-reviewer agent on this branch's changes.

**Add a store**
> /new-store boozt

**End a session**
> /wrap-up

---

## 6. Let Claude check its own work

Claude does much better work when it can **see whether it worked**:
- Logic → tests (`pnpm check`)
- UI → the app's built-in browser (Claude can open `localhost:3000`, click around and take screenshots), plus Playwright tests
- Collectors → run against the saved fixtures, then once against the real store

Always end build requests with how to check: "…then run /check and open the page to confirm it looks right."

---

## 7. Undo and safety nets

- **Stop Claude** mid-way: the stop button, or `Esc` in the terminal version.
- **Rewind** to an earlier point in the chat (also undoes Claude's file edits since then): `/rewind`, or `Esc` twice in the terminal version.
- **Git is the real save system.** Commit small and often. A branch per task means a bad idea is easy to throw away.
- **Protected files:** a hook blocks Claude from editing secrets (`.env`, `.env.local`…, but not `.env.example`), the lock file, `.git` and old migrations. It's a guard rail for normal edits, not a lock: a shell command could still change those files. The same goes for the "deny" rules in `.claude/settings.json`; the docs call rules that try to block command arguments "fragile".
- **Ask, not deny, for clean-ups:** `rm -rf` and `git reset --hard` are on the "ask" list, so Claude can propose them (for example `rm -rf .next` when the Next.js cache is broken) and you say yes or no. Denying them only pushes Claude toward other ways of doing the same thing. Force-pushing stays denied.

---

## 8. Saving your usage limits

- New chat per task; `/clear` between unrelated things
- Model and effort per task (see §3): Opus 5.5 high by default, stronger for planning, lighter for small things
- Don't ask Claude to "read the whole project". Point to the folder or file
- Agents cost extra (they start fresh and read files again). Use them for real jobs (reviews, a new store, a UI screen), not one-line questions
- Skills save typing *and* tokens: the routine is written once, well
- `/context` shows what's filling the memory

---

## 9. Learning while building (this is the point!)

Claude implements; you lead the design and decisions and review every change (D-017). **Your job is to understand it.** After each slice:
1. Read the diff (the list of changes). Ask about anything unclear.
2. For new concepts, ask: "Explain X in plain words, then show where we use it."
3. Every milestone, `/finish-milestone` adds to `docs/LEARNING.md`: what you learned, what was hard, and how you'd explain it in an interview.

In interviews you'll be asked "why did you do it this way?". `DECISIONS.md` and `LEARNING.md` are your answers.

---

## 10. Common traps

| Trap | Instead |
|---|---|
| One giant chat for days | One chat per task, `/wrap-up`, fresh start |
| "Build the whole milestone" in one go | Slices: small, working, merged one by one |
| Accepting code you don't understand | Ask for an explanation before merging |
| Adding shiny ideas mid-milestone | Idea parking lot in `ROADMAP.md` |
| CLAUDE.md growing to 500 lines | Keep it short. Add a rule only when Claude repeats a mistake |
| Skipping checks "just this once" | `/check` is cheap; bugs found later are expensive |
| Trusting old knowledge for libraries | Ask Claude to check the current docs, or add the Context7 plug-in (below) |
| Naming a skill like a built-in command (`/status`, `/review`…) | Your skill silently replaces the built-in one. Check the built-in list first |
| Telling an agent "ask me before you build" | Agents can't pause for you. Split it: "investigate only" → you approve → resume the agent to build |
| Claude asking you to look things up, check sites or run commands | Say "do it yourself": CLAUDE.md tells Claude to do the legwork and to name any tool it's missing |
| Big time estimates ("this will take 2 weeks") | Most tasks take a session or two with Claude doing the work. Ask what actually takes time |
| Every new chat re-suggesting the same plan changes | `docs/PLAN-CHANGES.md` lists what was changed and rejected; reviewers read it first |

---

## 11. Optional plug-ins (MCP servers) for later

Add these only when you feel the need:
- **Context7**: fetches up-to-date documentation for libraries, so Claude doesn't use outdated ways of doing things.
- **Supabase MCP**: lets Claude look at your database tables and data directly (use it on the dev database only, D-014).
- **Playwright MCP**: lets Claude control a browser for testing. Mostly unnecessary in the desktop app, which already has a built-in browser.
- **GitHub**: not needed; Claude uses the `gh` command-line tool.

---

## 12. Cheat sheet

| Command | Does |
|---|---|
| `/next` | Where are we, what's next |
| `/status` | Built-in: Claude Code version, model, account |
| `/plan-milestone M<n>` | Plan the next milestone (use with plan mode) |
| `/check` | Lint + types + tests, fix failures |
| `/new-store <name>` | Add a store collector |
| `/wrap-up` | Update progress notes, suggest a commit |
| `/finish-milestone` | Confirm the milestone is done, write a learning note |
| `/code-review` | Built-in code review of current changes |
| `/security-review` | Built-in security review |
| `/clear` | Fresh chat memory |
| `/compact` | Shrink a long chat into a summary |
| `/context` | See what fills the memory |
| `/rewind` | Go back to an earlier point |
| `/agents` | See and manage agents |
