# AI-Coder Prompt Set — Hotel Review & Feedback Dashboard

Use these prompts with an AI coding assistant. Run them sequentially or adapt them to your stack.

---

## Prompt 1: Create the Initial Project

You are an expert full-stack TypeScript developer. Build a web app for a Hotel Review & Feedback Dashboard.

Use this stack:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- PostgreSQL with Prisma

Create the initial project structure with these pages:

- `/dashboard`
- `/dashboard/topics`
- `/dashboard/tasks`
- `/dashboard/reviews`
- `/dashboard/hotels/[hotelId]`
- `/settings/sources`

The app manages review insights for 4 hotels:

- Gord Chiangmai
- Glyn Chiangmai
- Minime Hub
- Minime Home

Start with mock data. Do not implement scraping yet. Create a clean, professional hospitality dashboard UI with a left sidebar, top filter bar, KPI cards, charts, and tables.

---

## Prompt 2: Build Mock Data and Types

Create TypeScript types and mock data for the hotel review dashboard.

Required entities:

- Hotel
- ReviewSource
- Review
- ReviewAnalysis
- ImprovementTask
- TopicSummary
- SentimentSummary
- DashboardOverview

The mock data should include 4 hotels:

- Gord Chiangmai
- Glyn Chiangmai
- Minime Hub
- Minime Home

Create at least 40 mock reviews with realistic Thai/English hotel feedback covering:

- cleanliness
- staff friendliness
- check-in / check-out
- breakfast
- restaurant food
- location
- room comfort
- bathroom
- noise
- WiFi
- air conditioning
- parking
- value for money

Add realistic ratings, dates, sources, sentiment, topics, and department ownership.

---

## Prompt 3: Build the Executive Dashboard

Build the `/dashboard` page.

It should include:

1. Hotel filter
2. Date range filter
3. Source filter
4. KPI cards:
   - Average rating
   - Total reviews
   - New reviews
   - Positive feedback percentage
   - Negative feedback percentage
   - Critical issues count
5. Cross-hotel comparison table
6. Rating trend chart
7. Sentiment trend chart
8. Top 5 improvement tasks
9. Recent negative reviews

Use mock analytics calculated from the mock review data.

Make the UI responsive and easy for hotel managers to scan quickly.

---

## Prompt 4: Build Topic Frequency Analytics

Build the `/dashboard/topics` page.

It should show:

- Top mentioned topics
- Topic frequency bar chart
- Topic sentiment breakdown
- Topic trend over time
- Language split
- Most common keywords

Allow filters by:

- Hotel
- Date range
- Sentiment
- Source

Topics should include:

- cleanliness
- breakfast
- staff_friendliness
- noise
- wifi
- location
- room_comfort
- bathroom
- parking
- value_for_money

---

## Prompt 5: Build Improvement Task Ranking

Build the `/dashboard/tasks` page.

Create a task priority scoring function:

Priority Score = Frequency Score × Sentiment Severity × Rating Impact × Recency Weight

Show a table of improvement tasks with:

- Rank
- Task title
- Hotel
- Department
- Related topic
- Negative mention count
- Priority score
- Priority label
- Status
- Owner
- Due date

Also create expandable task cards showing:

- Evidence reviews
- Example guest quotes
- Suggested action
- Expected impact
- Related department

Support task statuses:

- new
- in_review
- planned
- in_progress
- completed
- ignored

---

## Prompt 6: Build Review Explorer

Build the `/dashboard/reviews` page.

It should show a searchable and filterable review list.

Filters:

- Hotel
- Rating
- Sentiment
- Topic
- Department
- Language
- Source
- Has manager response
- Critical only

Each review card should display:

- Hotel
- Source
- Rating
- Review date
- Reviewer name
- Original review text
- Translated text, if available
- Sentiment
- Topics
- Department
- Urgency
- Suggested response

Add a button to copy the suggested manager response.

---

## Prompt 7: Add Prisma Schema

Create a Prisma schema for:

- Hotel
- ReviewSource
- Review
- ReviewAnalysis
- ImprovementTask

Requirements:

- Reviews belong to hotels and review sources.
- ReviewAnalysis belongs to one review.
- ImprovementTask belongs to one hotel.
- ImprovementTask can reference multiple evidence reviews.
- Store topic and department arrays safely.
- Store source scraping status.
- Prevent duplicate reviews using `externalId` and `sourceId` when available.

Also create seed data for the 4 hotels and several mock review sources.

---

## Prompt 8: Add API Routes

Create API routes for the dashboard.

Required endpoints:

- `GET /api/hotels`
- `GET /api/reviews`
- `GET /api/reviews/:id`
- `GET /api/analytics/overview`
- `GET /api/analytics/topics`
- `GET /api/analytics/sentiment`
- `GET /api/analytics/hotel-comparison`
- `GET /api/improvement-tasks`
- `POST /api/improvement-tasks`
- `PATCH /api/improvement-tasks/:id`
- `POST /api/sources/:id/scrape`
- `POST /api/reviews/:id/analyze`
- `POST /api/reviews/:id/generate-response`

Use Prisma for database access. Add query parameters for hotelId, date range, sentiment, topic, sourceId, and rating.

---

## Prompt 9: Add AI Review Analysis Service

Create an AI analysis service for hotel reviews.

Input:

- hotel name
- rating
- review text
- review language
- review source

Output JSON:

```json
{
  "sentiment": "positive | neutral | negative | mixed",
  "sentimentScore": 0.0,
  "topics": ["cleanliness", "breakfast"],
  "departments": ["Housekeeping", "Food & Beverage"],
  "urgency": "low | medium | high | critical",
  "summary": "short manager-friendly summary",
  "suggestedTasks": ["specific improvement task"],
  "suggestedResponse": "polite manager response"
}
```

The model must support Thai and English reviews. Validate the output with Zod before saving.

Do not auto-post responses to Google. Only generate drafts.

---

## Prompt 10: Add Review Source Configuration

Build `/settings/sources`.

Managers should be able to view and edit review sources for each hotel.

Each source should show:

- Hotel
- Source name
- Source type
- URL
- Enabled status
- Last scraped time
- Scrape status
- Last error
- Manual refresh button

Use these source types:

- google_travel
- google_business
- manual_import
- other

For now, the manual refresh button should call `POST /api/sources/:id/scrape`, but the scraper can return mock data until ingestion is implemented.

---

## Prompt 11: Implement Scraper Interface, Not Final Scraper

Create a scraper abstraction layer.

Do not tightly couple the app to Google page structure.

Create:

- `ReviewScraper` interface
- `GoogleTravelReviewScraper`
- `GoogleBusinessReviewScraper`
- `ManualImportReviewScraper`
- `ScrapeResult` type
- duplicate detection logic
- scrape logging

The implementation may return mock data first.

Add comments explaining that production scraping should comply with source terms and may need official APIs or approved providers.

---

## Prompt 12: Polish the UI

Improve the dashboard UI for hotel managers.

Design direction:

- Calm, warm, professional hospitality feel
- Clear cards and tables
- Easy scanning
- Thai and English compatible typography
- Strong empty states
- Clear status badges
- Responsive layout

Add loading states, empty states, and error states for:

- No reviews found
- Source scrape failed
- Analytics loading
- AI analysis failed

Do not overcomplicate the UI.

