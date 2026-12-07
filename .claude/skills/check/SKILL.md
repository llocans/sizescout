---
name: check
description: Runs all project checks (lint, type check, tests) and fixes failures. Use before committing, before opening a pull request, and before saying a task is done.
---

1. Run `pnpm check` (lint + typecheck + tests across the monorepo).
   - If the script doesn't exist yet (before M2), run whatever of `pnpm lint`, `pnpm typecheck`, `pnpm test` exists, and say what's missing.
2. If everything passes: report "All checks passed" with a one-line summary (e.g. number of tests). Done.
3. If something fails:
   - Group the failures by cause, not by file.
   - Fix them one cause at a time, re-running only the relevant check after each fix.
   - **Never** silence a check to make it pass: no `@ts-ignore`, no `eslint-disable`, no `any`, no skipping or deleting tests, no lowering settings. If a check itself seems wrong, stop and explain.
   - If a fix would change behavior or touch code outside the current task, ask first.
4. Finish with `pnpm check` once more, then report in plain words: what failed, why, what you changed.
