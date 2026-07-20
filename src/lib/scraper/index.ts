/**
 * Review scraper abstraction.
 *
 * The dashboard must NOT be tightly coupled to any one source's page structure.
 * Each source type implements the same `ReviewScraper` interface, so parsers can
 * be swapped without touching dashboard or analytics code.
 *
 * The implementations in THIS file return MOCK data only and exist as the
 * offline fallback for local dev. Real ingestion now goes through the official
 * Google APIs in `src/lib/ingest`, which implement the same `ReviewScraper`
 * interface — call `getReviewProvider(source)` from there, not `getScraper`.
 */
import type { Review, ReviewSource, SourceType } from "../types";
import { REVIEWS } from "../reviews";

export interface ScrapedReview {
  externalId: string;
  reviewerName: string;
  rating: number;
  text: string;
  /** English rendering when `text` is in another language. */
  translatedText?: string;
  language?: string;
  reviewDate?: string;
  managerResponse?: string;
  sourceUrl?: string;
}

export interface ScrapeResult {
  sourceId: string;
  status: "success" | "partial" | "failed";
  fetched: number; // total parsed from the source
  added: number; // new after duplicate detection
  duplicates: number;
  error?: string;
  scrapedAt: string;
  reviews: ScrapedReview[];
}

export interface ReviewScraper {
  readonly sourceType: SourceType;
  scrape(source: ReviewSource): Promise<ScrapeResult>;
}

/** Drop reviews we already have for this source (by externalId). */
export function detectDuplicates(
  sourceId: string,
  scraped: ScrapedReview[],
  existing: Review[] = REVIEWS,
): { unique: ScrapedReview[]; duplicates: number } {
  const seen = new Set(
    existing.filter((r) => r.sourceId === sourceId).map((r) => r.externalId ?? r.id),
  );
  const unique: ScrapedReview[] = [];
  let duplicates = 0;
  for (const r of scraped) {
    if (seen.has(r.externalId)) duplicates++;
    else {
      seen.add(r.externalId);
      unique.push(r);
    }
  }
  return { unique, duplicates };
}

/** Simple structured scrape log — replace with real telemetry later. */
export function logScrape(result: ScrapeResult): void {
  // eslint-disable-next-line no-console
  console.info(
    `[scrape] ${result.sourceId} → ${result.status} (fetched ${result.fetched}, added ${result.added}, dup ${result.duplicates})`,
  );
}

abstract class BaseMockScraper implements ReviewScraper {
  abstract readonly sourceType: SourceType;

  /** Mock fetch — returns a couple of canned reviews shaped like real ones. */
  protected mockFetch(source: ReviewSource): ScrapedReview[] {
    const now = new Date().toISOString().slice(0, 10);
    return [
      {
        externalId: `${source.id}-mock-1`,
        reviewerName: "Sample Guest",
        rating: 5,
        text: "Lovely stay, friendly staff and a very clean room. (mock data)",
        language: "en",
        reviewDate: now,
      },
      {
        externalId: `${source.id}-mock-2`,
        reviewerName: "ผู้เข้าพักตัวอย่าง",
        rating: 3,
        text: "ห้องดีแต่เช็คอินช้า (ข้อมูลตัวอย่าง)",
        language: "th",
        reviewDate: now,
      },
    ];
  }

  async scrape(source: ReviewSource): Promise<ScrapeResult> {
    const scrapedAt = new Date().toISOString();
    if (!source.enabled) {
      return {
        sourceId: source.id,
        status: "failed",
        fetched: 0,
        added: 0,
        duplicates: 0,
        error: "Source is disabled.",
        scrapedAt,
        reviews: [],
      };
    }
    const fetched = this.mockFetch(source);
    const { unique, duplicates } = detectDuplicates(source.id, fetched);
    const result: ScrapeResult = {
      sourceId: source.id,
      status: "success",
      fetched: fetched.length,
      added: unique.length,
      duplicates,
      scrapedAt,
      reviews: unique,
    };
    logScrape(result);
    return result;
  }
}

export class GoogleTravelReviewScraper extends BaseMockScraper {
  readonly sourceType = "google_travel" as const;
}

export class GoogleBusinessReviewScraper extends BaseMockScraper {
  readonly sourceType = "google_business" as const;
}

export class ManualImportReviewScraper extends BaseMockScraper {
  readonly sourceType = "manual_import" as const;
  // A manual CSV/JSON import would parse an uploaded file here instead of fetching.
}

export class OtherReviewScraper extends BaseMockScraper {
  readonly sourceType = "other" as const;
}

/** Factory: pick the scraper implementation for a source type. */
export function getScraper(sourceType: SourceType): ReviewScraper {
  switch (sourceType) {
    case "google_travel":
      return new GoogleTravelReviewScraper();
    case "google_business":
      return new GoogleBusinessReviewScraper();
    case "manual_import":
      return new ManualImportReviewScraper();
    default:
      return new OtherReviewScraper();
  }
}
