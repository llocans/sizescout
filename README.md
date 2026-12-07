# SizeScout

> **Status: planning done, building starts soon.** Nothing to install or try yet.

Finding shoes in a less common size (EU 47+, or very small) means checking store after store, setting the same filters every time, only to find almost nothing in your size.

**SizeScout** is a size-first shoe finder: pick a brand and your size, and see only what's actually in stock in that size across online stores, with prices and links. If nothing fits yet, save an alert and get an email when your size appears or the price drops.

Starting with New Balance and stores that deliver to the Baltics.

## How it will work

1. **Collectors** read stock and prices from a few online stores every few hours, politely (respecting each store's rules).
2. A **database** keeps shoes, sizes in stock, prices and price history.
3. The **website** shows only what's in stock in your size.
4. An **alert checker** emails you when your size appears or gets cheaper.

## Tech

TypeScript · Next.js + React · Tailwind CSS + shadcn/ui · PostgreSQL (Supabase) + Drizzle · Zod · Vitest + Playwright · GitHub Actions · Vercel. A phone app (Expo / React Native) comes later.

Built as a solo, AI-assisted project: I lead the design and decisions and review every change; [Claude Code](https://claude.com/claude-code) implements. The project's rules and helpers are in [`.claude/`](.claude) and [`CLAUDE.md`](CLAUDE.md), and the reasoning behind each choice is in the [decision log](docs/DECISIONS.md).

## Plan and progress

- [Plan](docs/PLAN.md): what and why
- [Roadmap](docs/ROADMAP.md): milestones and what's next
- [Decisions](docs/DECISIONS.md): why things are the way they are
