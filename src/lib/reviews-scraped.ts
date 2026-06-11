/**
 * Real reviews collected in a one-off manual pull from the Google listing pages
 * referenced in the ReviewTarget_*.txt files (repo root).
 *
 * ⚠️ This was a single, manual, read-only collection round done at the owner's
 * request to preview real data in the dashboard. Ongoing automated scraping of
 * Google pages is NOT implemented (see docs/project_context.md §3) — production
 * ingestion should use official APIs, approved providers, or manual import.
 *
 * Raw entries are enriched at module load with the heuristic analyzer so they
 * get sentiment / topics / departments like the mock corpus. Relative Google
 * dates ("2 months ago") are approximated to ISO dates at collection time.
 */
import { heuristicAnalyze } from "./ai/analyze";
import { hotelName } from "./hotels";
import type { Department, HotelId, Language, Review, SourceType, Topic } from "./types";

interface RawScrapedReview {
  id: string;
  hotelId: HotelId;
  sourceId: string;
  sourceType: SourceType;
  reviewerName: string;
  rating: number;
  language: Language;
  text: string;
  translatedText?: string;
  /** Approximate — converted from Google's relative date at collection time. */
  reviewDate: string;
  managerResponse?: string;
}

/** Collected at: (pending — populated by the one-round pull) */
const RAW_SCRAPED: RawScrapedReview[] = [];

const COLLECTED_AT = "2026-06-11";

export const SCRAPED_REVIEWS: Review[] = RAW_SCRAPED.map((raw) => {
  const a = heuristicAnalyze({
    hotelName: hotelName(raw.hotelId),
    rating: raw.rating,
    text: raw.translatedText ?? raw.text,
    language: raw.language,
  });
  return {
    id: raw.id,
    externalId: raw.id,
    hotelId: raw.hotelId,
    sourceId: raw.sourceId,
    sourceType: raw.sourceType,
    reviewerName: raw.reviewerName,
    rating: raw.rating,
    language: raw.language,
    text: raw.text,
    translatedText: raw.translatedText,
    reviewDate: raw.reviewDate,
    scrapedAt: COLLECTED_AT,
    managerResponse: raw.managerResponse,
    isScraped: true,
    analysis: {
      sentiment: a.sentiment,
      sentimentScore: a.sentimentScore,
      topics: a.topics as Topic[],
      departments: a.departments as Department[],
      urgency: a.urgency,
      summary: a.summary,
      suggestedResponse: a.suggestedResponse,
    },
  } satisfies Review;
});
