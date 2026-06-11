# Hotel Review & Feedback Dashboard — Design Specification

## 1. Product Goal

Create a dashboard for hospitality managers to monitor guest reviews and feedback across 6 properties (4 hotels + 2 restaurants), identify recurring issues, and convert review insights into prioritized improvement tasks.

The dashboard should help managers answer:

- What are guests saying most often?
- Which feedback topics are increasing or decreasing?
- Which problems hurt ratings the most?
- What should the team fix first?
- How do the 6 properties compare?
- Which department should own each issue?

---

## 2. Properties in Scope

> **Update (11 Jun 2026):** the portfolio is 6 first-class entities — 4 hotels
> and 2 restaurants. The restaurants were previously modelled as extra review
> sources under their sibling hotels; they are now standalone properties with
> their own analytics, detail pages, and improvement tasks. The full, real
> Google review URLs for all 6 are kept in the `ReviewTarget_*.txt` files at
> the repository root and configured in `src/lib/hotels.ts`.

### Hotels

#### 1. Gord Chiangmai
Review sources:
- Google Travel hotel reviews (`ReviewTarget_GordChiangmai.txt`)
- Google Search / Google Business reviews

#### 2. Glyn Chiangmai
Review sources:
- Google Travel hotel reviews (`ReviewTarget_GlynChiangmai.txt`)
- Google Search / Google Business reviews

#### 3. Minime Hub
Review source:
- Google Search / Google Business reviews (`ReviewTarget_MinimeHub.txt`)

#### 4. Minime Home
Review source:
- Google Search / Google Business reviews (`ReviewTarget_MinimeHome.txt`)

### Restaurants

#### 5. Gord Kitchen
Review source:
- Google Search / Google Business reviews (`ReviewTarget_GordKitchen.txt`)

#### 6. Glyn Chiangmai Thai Cuisine
Review source:
- Google Search / Google Business reviews (`ReviewTarget_GlynChiangmaiThaiCusine.txt`)

---

## 3. Primary Users

### Hotel Owner / General Manager
Needs a cross-property view of performance, reputation health, and urgent issues.

### Property Manager
Needs property-specific feedback, trend changes, and department-level action items.

### Department Heads
Need filtered views for housekeeping, front office, food and beverage, maintenance, and guest service.

### Marketing / Reputation Manager
Needs review source breakdown, response status, recent negative reviews, and review volume trends.

---

## 4. Dashboard Structure

### Page 1: Executive Overview

Purpose: Give managers a quick health check across all hotels.

#### Components

1. **Hotel Filter**
   - All Hotels
   - Gord Chiangmai
   - Glyn Chiangmai
   - Minime Hub
   - Minime Home

2. **Date Range Filter**
   - Last 7 days
   - Last 30 days
   - Last 90 days
   - Year to date
   - Custom range

3. **Source Filter**
   - Google Travel
   - Google Business / Search
   - Restaurant / Kitchen listing
   - Future: Booking.com, Agoda, TripAdvisor, direct survey

4. **KPI Cards**
   - Average rating
   - Total reviews
   - New reviews in selected period
   - Positive feedback percentage
   - Negative feedback percentage
   - Review response rate
   - Critical issues count
   - Average sentiment score

5. **Cross-Hotel Comparison Table**

| Hotel | Avg Rating | Reviews | Positive % | Negative % | Top Issue | Trend |
|---|---:|---:|---:|---:|---|---|
| Gord Chiangmai | 4.4 | 580 | 82% | 8% | Breakfast wait time | Improving |
| Glyn Chiangmai | 4.5 | 420 | 85% | 6% | Parking | Stable |
| Minime Hub | 4.2 | 260 | 74% | 14% | Noise | Declining |
| Minime Home | 4.6 | 310 | 88% | 5% | Room availability | Improving |

6. **Rating Trend Chart**
   - Line chart showing average rating over time by hotel.

7. **Sentiment Trend Chart**
   - Positive, neutral, negative sentiment over time.

---

### Page 2: Feedback Frequency Analysis

Purpose: Show what guests mention most often.

#### Main Widgets

1. **Top Mentioned Topics**

| Topic | Mentions | Sentiment | Change vs Previous Period |
|---|---:|---|---:|
| Cleanliness | 124 | Positive | +8% |
| Breakfast | 98 | Mixed | +21% |
| Staff friendliness | 91 | Positive | -3% |
| Location | 86 | Positive | +2% |
| Noise | 54 | Negative | +33% |
| WiFi | 47 | Negative | +18% |

2. **Topic Frequency Bar Chart**
   - X-axis: number of mentions
   - Y-axis: topic
   - Color grouping by sentiment: positive, neutral, negative

3. **Topic Trend Chart**
   - Shows whether topics are increasing or decreasing.

4. **Review Keyword Cloud**
   - Supports Thai and English keywords.
   - Should exclude generic words such as hotel, room, stay, good, nice unless meaningful in context.

5. **Language Split**
   - Thai reviews
   - English reviews
   - Chinese reviews
   - Other languages

---

### Page 3: Top Improvement Tasks

Purpose: Convert feedback into prioritized actions.

#### Priority Formula

Each issue receives an improvement priority score:

`Priority Score = Frequency Score × Sentiment Severity × Rating Impact × Recency Weight`

Where:

- Frequency Score = how often the issue is mentioned
- Sentiment Severity = how negative the language is
- Rating Impact = how strongly the topic correlates with low ratings
- Recency Weight = recent issues are weighted higher

#### Improvement Task Table

| Rank | Task | Hotel | Department | Evidence | Priority | Status |
|---:|---|---|---|---|---|---|
| 1 | Reduce check-in waiting time | Gord Chiangmai | Front Office | 38 negative mentions | Critical | New |
| 2 | Improve WiFi stability | Minime Hub | Maintenance | 27 negative mentions | High | In Review |
| 3 | Add breakfast variety | Glyn Chiangmai | F&B | 24 mixed reviews | Medium | Planned |
| 4 | Reduce street-facing room noise | Minime Home | Operations | 19 complaints | High | New |

#### Task Card Design

Each task card should show:

- Task title
- Assigned hotel
- Assigned department
- Priority level
- Related topic
- Number of negative mentions
- Example guest quotes
- Suggested action
- Expected impact
- Status
- Owner
- Due date

#### Task Statuses

- New
- In Review
- Planned
- In Progress
- Completed
- Ignored / Not Actionable

---

### Page 4: Sentiment by Category

Purpose: Help each department understand performance.

#### Categories

- Room cleanliness
- Staff friendliness
- Check-in / check-out
- Breakfast / restaurant
- Location
- WiFi
- Noise
- Room comfort
- Bathroom
- Air conditioning
- Parking
- Value for money
- Design / atmosphere
- Family friendliness

#### Category Score Table

| Category | Positive | Neutral | Negative | Avg Rating When Mentioned | Owner |
|---|---:|---:|---:|---:|---|
| Staff | 92% | 5% | 3% | 4.7 | General Manager |
| Cleanliness | 84% | 8% | 8% | 4.3 | Housekeeping |
| Breakfast | 65% | 20% | 15% | 4.0 | F&B |
| WiFi | 42% | 18% | 40% | 3.4 | Maintenance |
| Noise | 31% | 14% | 55% | 3.1 | Operations |

---

### Page 5: Individual Reviews Explorer

Purpose: Let managers inspect original reviews behind the analytics.

#### Filters

- Hotel
- Date range
- Rating
- Sentiment
- Topic
- Department
- Language
- Review source
- Has manager response
- Contains image
- Critical only

#### Review Card

Each review card should contain:

- Guest name or anonymized reviewer name
- Rating
- Date
- Source
- Hotel
- Original review text
- Translated review text, if needed
- Detected topics
- Sentiment
- Urgency level
- Suggested reply
- Related improvement task

---

### Page 6: Manager Response Assistant

Purpose: Help hotel teams respond faster and more consistently.

#### Features

- Generate polite response in Thai or English
- Match tone to review sentiment
- Apologize for negative experience
- Thank guest for positive feedback
- Mention specific issue from review
- Avoid over-promising
- Allow human review before posting

#### Response Templates

1. Positive review response
2. Negative review apology
3. Mixed review response
4. Food / breakfast complaint
5. Cleanliness complaint
6. Noise complaint
7. Staff praise response

---

## 5. Visual Style Direction

### Design Personality

- Calm
- Professional
- Hospitality-focused
- Warm but data-driven
- Easy for non-technical managers

### Suggested Layout

- Left sidebar navigation
- Top filter bar
- KPI cards at top
- Main content cards below
- White or soft neutral background
- Clear status badges
- Minimal clutter

### Suggested Color Semantics

- Positive: green
- Neutral: gray / blue-gray
- Negative: red
- Warning: amber
- Critical: deep red
- Completed: green
- In Progress: blue

### Typography

- Use a modern sans-serif font.
- Prioritize readability over decoration.
- Support Thai and English text cleanly.

### Data Density

Managers need fast scanning. Use:

- KPI cards
- Compact tables
- Charts with clear legends
- Expandable review detail panels
- Drill-down from summary to review evidence

---

## 6. AI Insight Features

### Insight Types

1. **Trend Alert**
   - Example: “Noise complaints increased 33% in the last 30 days at Minime Hub.”

2. **Root Cause Guess**
   - Example: “Most negative noise reviews mention street-facing rooms and weekend nights.”

3. **Recommended Action**
   - Example: “Add earplugs to rooms facing the main road and mark these rooms in the PMS.”

4. **Positive Highlight**
   - Example: “Staff friendliness is the strongest driver of 5-star reviews across all hotels.”

5. **Review Response Draft**
   - Example: “Thank you for your feedback. We are sorry that the check-in experience was slower than expected...”

---

## 7. Empty States

### No Reviews Found
Message: “No reviews match the selected filters. Try expanding the date range or selecting all sources.”

### Data Loading
Message: “Collecting latest review data...”

### Scraping Error
Message: “Some review sources could not be updated. Showing last available data.”

---

## 8. MVP Scope

### MVP Must Have

- 4-hotel selector
- Review ingestion from provided Google review sources
- Review list with rating, date, source, hotel, text
- Sentiment classification
- Topic tagging
- Feedback frequency chart
- Top improvement task ranking
- Cross-hotel comparison
- Basic manager response suggestion

### MVP Nice to Have

- Competitor comparison
- Department assignment automation
- Thai-English translation
- Review response tracking
- Task owner and due date workflow
- PDF / CSV export
- Weekly email report

---

## 9. Key User Flows

### Flow 1: Manager Checks Hotel Health

1. Open dashboard
2. Select “All Hotels”
3. View rating and sentiment KPIs
4. Compare hotels
5. Click hotel with declining trend
6. See top negative topics
7. Open improvement task list

### Flow 2: Manager Investigates Complaints

1. Select hotel
2. Filter sentiment = negative
3. Select topic = noise
4. Read original reviews
5. View generated recommended actions
6. Create task for operations team

### Flow 3: Reputation Manager Responds to Reviews

1. Open Review Explorer
2. Filter “No manager response”
3. Open review
4. Generate response draft
5. Edit manually
6. Mark as responded

---

## 10. Success Metrics

- Reduce time to identify top issues
- Increase review response rate
- Reduce unresolved negative review themes
- Improve average rating over time
- Improve sentiment by category
- Increase manager usage frequency
- Reduce manual review reading workload

