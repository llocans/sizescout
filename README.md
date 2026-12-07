# SizeScout

> **Status: stopped after the research phase (2026-12-07).** No app was built. Why: [D-022](docs/DECISIONS.md).

Finding shoes in a less common size (EU 47+, or very small) means checking store after store, setting the same filters every time, only to find almost nothing in your size.

**SizeScout** was meant to be a size-first shoe finder: pick a brand and your size, and see only what's actually in stock in that size across online stores, with prices and links, plus an email alert when your size appears or gets cheaper. It started with New Balance and stores that deliver to the Baltics.

## Why it stopped

The first milestone checked which stores could be read. The big ones, where most of the stock in rare sizes is (Zalando, About You, Sports Direct, Sportland), block automated reading or forbid it in their terms, and their affiliate feeds aren't realistic for a brand-new solo site. Without them the "check every store for you" promise doesn't hold, so the project stopped before any app code was written.

## What's here

- [Store check](docs/research/store-check.md): how 16 stores were tested (reachability from GitHub Actions, terms, data sources, stock counts in EU 47)
- [`spikes/`](spikes): the small test scripts that read Boozt and Overkill, and a GitHub Actions workflow that ran them from the cloud
- [Plan](docs/PLAN.md) and [roadmap](docs/ROADMAP.md): what was planned (milestones M2–M9 were never started)
- [Decisions](docs/DECISIONS.md): why things were decided the way they were

Built as a solo, AI-assisted project: I led the design and decisions and reviewed every change; [Claude Code](https://claude.com/claude-code) implemented. The project's rules and helpers are in [`.claude/`](.claude) and [`CLAUDE.md`](CLAUDE.md).
