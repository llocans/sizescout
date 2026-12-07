---
name: new-store
description: Adds a new online store to SizeScout by running the collector-builder agent, then wires up tracking. Argument is the store name, e.g. boozt.
argument-hint: <store-name>
disable-model-invocation: true
---

Add the store **$ARGUMENTS**.

1. Make sure you're on a fresh branch from an up-to-date `main`: `feat/store-$ARGUMENTS`. Create it if needed (ask if there are uncommitted changes).
2. Read the row and notes for $ARGUMENTS in `docs/research/store-check.md`, if present.
3. Start the **collector-builder** agent with the task "investigate only: $ARGUMENTS". It reports and stops (a subagent can't pause to wait for the user, so the approval happens here, between two runs).
4. Show its findings and plan to the user in plain words and **wait for a go-ahead**. If the store isn't usable (robots.txt, bot blocking, no per-size stock), stop here and record why in `docs/research/store-check.md`.
5. On a go-ahead, **resume the same agent** (so it keeps what it learned) with "build it". After it builds: run `/check`, then have the **code-reviewer** agent review the branch.
6. Update tracking:
   - `docs/research/store-check.md`: fill in or update the store's row and notes
   - `docs/DECISIONS.md`: add an entry if the data source choice was non-obvious
   - `docs/ROADMAP.md`: tick the matching item, if there is one
7. Suggest the commit (`feat: add <store> collector`) and a pull request with `gh pr create`. Ask before pushing.
