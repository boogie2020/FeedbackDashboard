# Project Context — Hotel Review & Feedback Dashboard

## 1. Project Summary

Build a web-based dashboard that aggregates guest reviews from Google review sources for 4 Chiang Mai hotel properties, analyzes review sentiment and topics, and helps hotel managers prioritize improvement tasks.

The product should transform raw guest feedback into operational insight.

Primary users are hotel owners, property managers, department heads, and reputation managers.

---

## 2. Properties and Review Sources

> **Update (11 Jun 2026):** the system supports 6 properties — 4 hotels and
> 2 restaurants — each as a first-class entity with `entityType: "hotel" |
> "restaurant"`. Real Google review URLs are in the repo-root
> `ReviewTarget_*.txt` files.

Hotels:

1. Gord Chiangmai
2. Glyn Chiangmai
3. Minime Hub
4. Minime Home

Restaurants:

5. Gord Kitchen
6. Glyn Chiangmai Thai Cuisine

Each property may have multiple Google review sources (hotel listings, search/business listings).

### Source Configuration Model

Each source should be configurable rather than hardcoded.

Example:

```json
{
  "hotelId": "gord-chiangmai",
  "hotelName": "Gord Chiangmai",
  "sources": [
    {
      "sourceId": "gord-google-travel",
      "sourceType": "google_travel",
      "url": "PROVIDED_GOOGLE_TRAVEL_URL",
      "enabled": true
    },
    {
      "sourceId": "gord-kitchen-google-business",
      "sourceType": "google_business",
      "url": "PROVIDED_GOOGLE_SEARCH_REVIEW_URL",
      "enabled": true
    }
  ]
}
```

---

## 3. Important Data Collection Notes

> **Note (12 Jun 2026):** at the owner's request, a single manual, read-only
> pull of real Google reviews was performed through the owner's own browser
> session to preview real data (36 reviews across the 6 properties, stored in
> `src/lib/reviews-scraped.ts` and badged "Real review" in the UI). This was a
> one-off preview, **not** an automated scraper. Ongoing collection must still
> follow the recommended approach below.

Google review scraping may be limited by technical, legal, and reliability constraints. Before production use, confirm the allowed collection method.

Recommended approach order:

1. Use official APIs or approved third-party review providers where possible.
2. If scraping is used, store only necessary review data and respect rate limits.
3. Keep raw source URLs configurable.
4. Store `lastScrapedAt`, `scrapeStatus`, and `scrapeError` for each source.
5. Expect Google page structure to change.
6. Build the ingestion layer so parsers can be replaced without changing dashboard logic.

---

## 4. Core Features

### Review Ingestion

The system should collect:

- Review ID
- Hotel ID
- Source ID
- Source type
- Reviewer name or anonymized name
- Rating
- Review text
- Review language
- Review date
- Scraped date
- Manager response, if available
- Review URL, if available

### Review Analysis

For each review, the system should calculate:

- Sentiment: positive, neutral, negative, mixed
- Sentiment score from -1 to +1
- Topics mentioned
- Department owner
- Urgency level
- Suggested improvement task
- Suggested manager response
- Translation, if review is not in the manager’s preferred language

### Dashboard Analytics

The system should calculate:

- Average rating
- Review count
- Review count by hotel
- Review count by source
- Review count over time
- Sentiment distribution
- Topic frequency
- Negative topic frequency
- Rating trend
- Cross-hotel comparison
- Top improvement opportunities

---

## 5. Suggested Tech Stack

This can be adjusted by the development team.

### Frontend

- Next.js or React
- TypeScript
- Tailwind CSS
- shadcn/ui or similar component library
- Recharts, ECharts, or Tremor for charts

### Backend

- Node.js / TypeScript
- Next.js API routes, NestJS, or Express
- PostgreSQL
- Prisma ORM
- Background job queue for scraping and analysis

### AI / NLP

- LLM-based review classification
- Optional cheaper model for batch sentiment/topic tagging
- Embeddings for semantic topic clustering
- Translation support for Thai and English

### Scraping / Ingestion

- Playwright for browser-based collection if scraping is approved
- Job queue for scheduled collection
- Parser abstraction per source type

---

## 6. Proposed Data Model

### Hotel

```ts
type Hotel = {
  id: string;
  name: string;
  brandGroup?: string;
  location?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};
```

### ReviewSource

```ts
type ReviewSource = {
  id: string;
  hotelId: string;
  name: string;
  sourceType: 'google_travel' | 'google_business' | 'manual_import' | 'other';
  url: string;
  enabled: boolean;
  lastScrapedAt?: Date;
  scrapeStatus?: 'idle' | 'success' | 'failed' | 'partial';
  scrapeError?: string;
};
```

### Review

```ts
type Review = {
  id: string;
  externalId?: string;
  hotelId: string;
  sourceId: string;
  reviewerName?: string;
  rating: number;
  language?: string;
  text: string;
  translatedText?: string;
  reviewDate?: Date;
  scrapedAt: Date;
  managerResponse?: string;
  sourceUrl?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

### ReviewAnalysis

```ts
type ReviewAnalysis = {
  id: string;
  reviewId: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
  sentimentScore: number;
  topics: string[];
  departments: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  suggestedResponse?: string;
  suggestedTasks?: string[];
  analyzedAt: Date;
};
```

### ImprovementTask

```ts
type ImprovementTask = {
  id: string;
  hotelId: string;
  title: string;
  description: string;
  department: string;
  topic: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  priorityScore: number;
  evidenceReviewIds: string[];
  status: 'new' | 'in_review' | 'planned' | 'in_progress' | 'completed' | 'ignored';
  ownerName?: string;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

---

## 7. Topic Taxonomy

Initial topic categories:

- cleanliness
- staff_friendliness
- check_in_checkout
- breakfast
- restaurant_food
- location
- room_comfort
- bathroom
- noise
- wifi
- air_conditioning
- parking
- value_for_money
- design_atmosphere
- family_friendliness
- maintenance
- booking_experience
- other

Each topic should map to a default department.

Example:

```json
{
  "cleanliness": "Housekeeping",
  "staff_friendliness": "General Manager",
  "check_in_checkout": "Front Office",
  "breakfast": "Food & Beverage",
  "restaurant_food": "Food & Beverage",
  "wifi": "Maintenance",
  "noise": "Operations",
  "air_conditioning": "Maintenance",
  "parking": "Operations"
}
```

---

## 8. Priority Scoring

Improvement tasks should be ranked using this logic:

```txt
Priority Score = Frequency Score × Sentiment Severity × Rating Impact × Recency Weight
```

Suggested values:

- Frequency Score: normalized count of mentions
- Sentiment Severity:
  - positive = 0
  - neutral = 0.3
  - mixed = 0.6
  - negative = 1.0
- Rating Impact:
  - 5-star = 0.1
  - 4-star = 0.3
  - 3-star = 0.6
  - 2-star = 0.8
  - 1-star = 1.0
- Recency Weight:
  - last 7 days = 1.3
  - last 30 days = 1.1
  - older = 1.0

---

## 9. API Endpoints

Suggested initial API endpoints:

```txt
GET /api/hotels
GET /api/reviews
GET /api/reviews/:id
GET /api/analytics/overview
GET /api/analytics/topics
GET /api/analytics/sentiment
GET /api/analytics/hotel-comparison
GET /api/improvement-tasks
POST /api/improvement-tasks
PATCH /api/improvement-tasks/:id
POST /api/sources/:id/scrape
POST /api/reviews/:id/analyze
POST /api/reviews/:id/generate-response
```

---

## 10. Frontend Pages

### `/dashboard`
Executive overview.

### `/dashboard/topics`
Topic frequency and sentiment trends.

### `/dashboard/tasks`
Prioritized improvement task list.

### `/dashboard/reviews`
Review explorer.

### `/dashboard/hotels/[hotelId]`
Hotel-specific detail page.

### `/settings/sources`
Manage review source URLs and scrape status.

---

## 11. MVP Development Milestones

### Milestone 1: Static Prototype

- Build dashboard UI using mock data
- Include all 4 hotels
- Show KPI cards, charts, review table, and task list

### Milestone 2: Database and API

- Create database schema
- Add seed data
- Build analytics endpoints
- Connect frontend to backend

### Milestone 3: Review Ingestion

- Add source configuration
- Implement ingestion job interface
- Add manual CSV import as fallback
- Add Google source parser only if approved

### Milestone 4: AI Analysis

- Sentiment classification
- Topic tagging
- Suggested response generation
- Improvement task generation

### Milestone 5: Manager Workflow

- Assign task owner
- Update task status
- Export reports
- Track response status

---

## 12. Non-Functional Requirements

- Support Thai and English text
- Keep original review text unchanged
- Store translated text separately
- Avoid duplicate reviews across repeated scrapes
- Dashboard should load within 3 seconds for typical data volume
- Background jobs should not block dashboard usage
- Scraper failures should not break analytics from existing data
- User should be able to refresh one source manually

---

## 13. Risks and Open Questions

### Risks

- Google scraping reliability
- Google terms and anti-bot restrictions
- Duplicate reviews across hotel and restaurant listings
- Mixed Thai-English reviews
- Incorrect topic classification
- AI-generated tasks may require human approval

### Open Questions

- Will the production system use official APIs, scraping, manual CSV import, or third-party review providers?
- Should restaurant reviews be mixed with hotel reviews or analyzed separately?
- Who will own improvement tasks?
- Is login required for internal users?
- Do managers need mobile support?
- Should generated review responses be posted automatically or only drafted?

