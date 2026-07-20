/**
 * Core domain types for the Hotel Review & Feedback Dashboard.
 * These mirror the proposed data model in docs/project_context.md and are the
 * single source of truth shared by the mock-data layer, analytics helpers,
 * the UI, and (later) the Prisma-backed API.
 */

/**
 * Property identifiers. The portfolio covers 4 hotels and 2 restaurants;
 * the type keeps the historical `HotelId` name because it is referenced
 * throughout the app, but it identifies any property (see `EntityType`).
 */
export type HotelId =
  | "gord-chiangmai"
  | "glyn-chiangmai"
  | "minime-hub"
  | "minime-home"
  | "gord-kitchen"
  | "glyn-thai-cuisine";

export type EntityType = "hotel" | "restaurant";

export type SourceType =
  | "google_travel"
  | "google_business"
  | "manual_import"
  | "other";

export type ScrapeStatus = "idle" | "success" | "failed" | "partial";

export type Sentiment = "positive" | "neutral" | "negative" | "mixed";

export type Urgency = "low" | "medium" | "high" | "critical";

export type Priority = "low" | "medium" | "high" | "critical";

export type TaskStatus =
  | "new"
  | "in_review"
  | "planned"
  | "in_progress"
  | "completed"
  | "ignored";

export type Language = "th" | "en" | "zh" | "other";

/** Topic taxonomy — see docs/project_context.md §7. */
export type Topic =
  | "cleanliness"
  | "staff_friendliness"
  | "check_in_checkout"
  | "breakfast"
  | "restaurant_food"
  | "location"
  | "room_comfort"
  | "bathroom"
  | "noise"
  | "wifi"
  | "air_conditioning"
  | "parking"
  | "value_for_money"
  | "design_atmosphere"
  | "family_friendliness"
  | "maintenance"
  | "booking_experience"
  | "other";

export type Department =
  | "Housekeeping"
  | "General Manager"
  | "Front Office"
  | "Food & Beverage"
  | "Maintenance"
  | "Operations"
  | "Guest Service";

export interface Hotel {
  id: HotelId;
  name: string;
  entityType: EntityType;
  brandGroup?: string;
  location?: string;
  active: boolean;
}

export interface ReviewSource {
  id: string;
  hotelId: HotelId;
  name: string;
  sourceType: SourceType;
  url: string;
  /**
   * Google Place ID (`ChIJ...`). Drives both official providers: the Places API
   * queries it directly, and the Business Profile provider uses it to look up
   * the matching GBP location. See src/lib/ingest.
   */
  placeId?: string;
  /** Optional GBP overrides; skip the Place ID lookup when both are known. */
  googleAccountId?: string;
  googleLocationId?: string;
  enabled: boolean;
  lastScrapedAt?: string; // ISO date
  scrapeStatus?: ScrapeStatus;
  scrapeError?: string;
}

export interface ReviewAnalysis {
  sentiment: Sentiment;
  sentimentScore: number; // -1 .. +1
  topics: Topic[];
  departments: Department[];
  urgency: Urgency;
  summary: string;
  suggestedResponse?: string;
  suggestedTasks?: string[];
}

export interface Review {
  id: string;
  externalId?: string;
  hotelId: HotelId;
  sourceId: string;
  sourceType: SourceType;
  reviewerName: string;
  rating: number; // 1 .. 5
  language: Language;
  text: string;
  translatedText?: string;
  reviewDate: string; // ISO date
  scrapedAt: string; // ISO date
  managerResponse?: string;
  sourceUrl?: string;
  hasImage?: boolean;
  /** True when this review came from a real one-off scrape rather than mock data. */
  isScraped?: boolean;
  analysis: ReviewAnalysis;
}

export interface ImprovementTask {
  id: string;
  hotelId: HotelId;
  title: string;
  description: string;
  department: Department;
  topic: Topic;
  priority: Priority;
  priorityScore: number;
  negativeMentions: number;
  evidenceReviewIds: string[];
  exampleQuotes: string[];
  suggestedAction: string;
  expectedImpact: string;
  status: TaskStatus;
  ownerName?: string;
  dueDate?: string; // ISO date
}

/** Aggregated topic stats for the Topic Frequency page. */
export interface TopicSummary {
  topic: Topic;
  label: string;
  mentions: number;
  positive: number;
  neutral: number;
  negative: number;
  dominantSentiment: Sentiment;
  changePct: number; // vs previous period
  avgRatingWhenMentioned: number;
  department: Department;
}

/** Sentiment distribution, optionally over a time bucket. */
export interface SentimentSummary {
  positive: number;
  neutral: number;
  negative: number;
  mixed: number;
  total: number;
}

export interface TrendPoint {
  date: string; // ISO date (bucket start)
  label: string; // human label e.g. "Apr"
  [series: string]: string | number;
}

export interface HotelComparisonRow {
  hotelId: HotelId;
  hotel: string;
  avgRating: number;
  reviews: number;
  positivePct: number;
  negativePct: number;
  topIssue: string;
  trend: "Improving" | "Stable" | "Declining";
}

export interface DashboardOverview {
  avgRating: number;
  totalReviews: number;
  newReviews: number;
  positivePct: number;
  negativePct: number;
  responseRate: number;
  criticalIssues: number;
  avgSentiment: number;
  sentiment: SentimentSummary;
  comparison: HotelComparisonRow[];
}

export type DateRangeKey = "7d" | "30d" | "90d" | "ytd" | "all";
