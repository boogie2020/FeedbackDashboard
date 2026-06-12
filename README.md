# Hotel Review & Feedback Dashboard

A dashboard for hospitality managers to monitor guest reviews across six Chiang
Mai properties, spot recurring issues, and turn feedback into prioritised
improvement tasks.

**Hotels:** Gord Chiangmai · Glyn Chiangmai · Minime Hub · Minime Home
**Restaurants:** Gord Kitchen · Glyn Chiangmai Thai Cuisine

Each property is a first-class entity (`entityType: hotel | restaurant`) with
its own review sources, analytics, detail page, and improvement tasks. The
real Google review URLs for all six are kept in `ReviewTarget_*.txt` at the
repo root and configured per source in [`src/lib/hotels.ts`](src/lib/hotels.ts).

This repository is **Milestone 1: a working static prototype** built on a typed
mock-data layer, plus the **Prisma schema, seed, and API route handlers** ready
for the database milestone. See [`docs/`](docs/) for the original design and
project context.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** — calm, warm hospitality theme; Thai + English typography
- **Recharts** — rating, sentiment, and topic charts
- **Prisma 6** (PostgreSQL) — schema + seed (not yet wired to the live UI)
- **Zod** — validates the AI analysis service output

## Getting started

```bash
npm install
npm run dev
# open http://localhost:3000  → redirects to /dashboard
```

The prototype runs entirely on mock data — **no database or API key required.**

### Login

The dashboard is gated by a simple single-account login (no user-management
module yet) because it now displays real review data. Credentials come from
`AUTH_USERNAME` / `AUTH_PASSWORD` (see `.env.example`), defaulting to the shared
test account if unset:

- **Username:** `yamandoh`
- **Password:** `280923`

A successful login sets an HMAC-signed, httpOnly session cookie (8-hour expiry);
[`src/middleware.ts`](src/middleware.ts) redirects all unauthenticated requests
to `/login`. Use the **Log out** button in the top-right of any page to end the
session. Set a real `AUTH_SECRET` for any shared deployment.

## Pages

| Route | Purpose |
|---|---|
| `/dashboard` | Executive overview — KPIs, cross-hotel comparison, rating & sentiment trends, top tasks, recent negatives |
| `/dashboard/topics` | Topic frequency, sentiment breakdown, topic trends, language split, keyword cloud |
| `/dashboard/tasks` | Prioritised improvement tasks with expandable evidence cards |
| `/dashboard/reviews` | Filterable & searchable review explorer with copy-able suggested responses |
| `/dashboard/hotels/[hotelId]` | Per-property detail |
| `/settings/sources` | Manage review sources & trigger (mock) scrapes |

## Priority scoring

Improvement tasks are ranked by:

```
Priority Score = Frequency Score × Sentiment Severity × Rating Impact × Recency Weight
```

See [`src/lib/analytics.ts`](src/lib/analytics.ts) (`computePriorityScore`).

## Project structure

```
src/
  app/
    (app)/            # shared sidebar shell: dashboard + settings pages
    api/              # route handlers (hotels, reviews, analytics, tasks, scrape, AI)
  components/         # UI primitives, charts, layout, review card
  lib/
    types.ts          # domain types
    hotels.ts         # 6 properties (4 hotels + 2 restaurants) + review sources
    reviews.ts        # mock reviews (Thai / English / Chinese) with analysis
    reviews-scraped.ts# 36 REAL reviews pulled once from the Google listings (2026-06-12)
    tasks.ts          # derived improvement tasks
    analytics.ts      # filtering, aggregation, trends, priority scoring
    scraper/          # ReviewScraper abstraction (returns mock data)
    ai/analyze.ts     # AI analysis service (heuristic now; Claude-ready) + Zod
prisma/
  schema.prisma       # Hotel, ReviewSource, Review, ReviewAnalysis, ImprovementTask
  seed.ts             # seeds the 4 hotels, sources, reviews, and tasks
docs/                 # design.md, project_context.md, ai_coder_prompts.md
```

## Database (next milestone)

```bash
cp .env.example .env          # set DATABASE_URL
npx prisma migrate dev --name init
npm run db:seed               # loads the mock corpus into Postgres
```

## API endpoints

`GET /api/hotels` · `GET /api/reviews` · `GET /api/reviews/:id` ·
`GET /api/analytics/{overview,topics,sentiment,hotel-comparison}` ·
`GET|POST /api/improvement-tasks` · `PATCH /api/improvement-tasks/:id` ·
`POST /api/sources/:id/scrape` · `POST /api/reviews/:id/analyze` ·
`POST /api/reviews/:id/generate-response`

All endpoints currently serve data from the mock/analytics layer.

## Notes & roadmap

- **Scraping** is abstracted behind `ReviewScraper` and returns mock data. Production
  collection must comply with each source's terms — prefer official APIs or approved
  providers.
- **AI analysis** uses a deterministic heuristic so the prototype runs offline. Set
  `ANTHROPIC_API_KEY` and wire `callClaude` in [`src/lib/ai/analyze.ts`](src/lib/ai/analyze.ts)
  (model `claude-opus-4-8`) to enable real Thai/English analysis. Generated manager
  responses are **drafts only** — never auto-posted.
