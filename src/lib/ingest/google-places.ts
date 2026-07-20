/**
 * Google Places API (New) review provider.
 *
 * Needs only a server-side API key plus each source's Place ID, so it works the
 * moment billing is enabled on the Cloud project — no OAuth, no owner consent.
 *
 * ⚠️ Hard limit: Places returns at most FIVE reviews per place and offers no
 * pagination. It is the right provider for properties you do not own; for the
 * full review history use the Business Profile provider instead.
 *
 * Docs: https://developers.google.com/maps/documentation/places/web-service/place-details
 */
import type { ReviewScraper, ScrapeResult, ScrapedReview } from "../scraper";
import { detectDuplicates, logScrape } from "../scraper";
import type { ReviewSource } from "../types";
import { placesConfig } from "./config";
import { toIsoDate, toLanguage } from "./normalize";

const PLACES_ENDPOINT = "https://places.googleapis.com/v1/places";

/** Only the fields we actually consume — Places bills per requested field set. */
const FIELD_MASK = [
  "id",
  "displayName",
  "rating",
  "userRatingCount",
  "googleMapsUri",
  "reviews",
].join(",");

interface PlacesLocalizedText {
  text?: string;
  languageCode?: string;
}

interface PlacesReview {
  name?: string;
  rating?: number;
  text?: PlacesLocalizedText;
  originalText?: PlacesLocalizedText;
  authorAttribution?: { displayName?: string };
  publishTime?: string;
  googleMapsUri?: string;
}

interface PlacesDetailsResponse {
  id?: string;
  reviews?: PlacesReview[];
  error?: { message?: string; status?: string };
}

/**
 * `places/ChIJ.../reviews/abc123` → `abc123`. Falls back to the whole resource
 * name so duplicate detection still has a stable key if the format shifts.
 */
function reviewExternalId(name: string | undefined, index: number): string {
  if (!name) return `places-unknown-${index}`;
  const id = name.split("/").pop();
  return id && id.length > 0 ? id : name;
}

function mapReview(review: PlacesReview, index: number): ScrapedReview | null {
  // Ratings-only reviews carry no text; the analyzer has nothing to work with.
  const original = review.originalText?.text?.trim();
  const translated = review.text?.text?.trim();
  const text = original || translated;
  if (!text) return null;

  return {
    externalId: reviewExternalId(review.name, index),
    reviewerName: review.authorAttribution?.displayName ?? "Google user",
    rating: review.rating ?? 0,
    text,
    // `text` is Google's translation when it differs from the original.
    translatedText: original && translated && original !== translated ? translated : undefined,
    language: toLanguage(review.originalText?.languageCode ?? review.text?.languageCode),
    reviewDate: toIsoDate(review.publishTime),
    sourceUrl: review.googleMapsUri,
  };
}

export class GooglePlacesReviewProvider implements ReviewScraper {
  readonly sourceType = "google_business" as const;

  async scrape(source: ReviewSource): Promise<ScrapeResult> {
    const scrapedAt = new Date().toISOString();
    const fail = (error: string): ScrapeResult => ({
      sourceId: source.id,
      status: "failed",
      fetched: 0,
      added: 0,
      duplicates: 0,
      error,
      scrapedAt,
      reviews: [],
    });

    if (!source.enabled) return fail("Source is disabled.");
    if (!source.placeId) return fail(`Source ${source.id} has no placeId configured.`);

    const config = placesConfig();
    if (!config.configured) return fail("GOOGLE_PLACES_API_KEY is not set.");

    const url = new URL(`${PLACES_ENDPOINT}/${source.placeId}`);
    url.searchParams.set("languageCode", config.languageCode);

    let payload: PlacesDetailsResponse;
    try {
      const response = await fetch(url, {
        headers: {
          "X-Goog-Api-Key": config.apiKey,
          "X-Goog-FieldMask": FIELD_MASK,
        },
        cache: "no-store",
      });
      payload = (await response.json()) as PlacesDetailsResponse;
      if (!response.ok) {
        return fail(
          `Places API ${response.status}: ${payload.error?.message ?? response.statusText}`,
        );
      }
    } catch (error) {
      return fail(`Places API request failed: ${(error as Error).message}`);
    }

    const fetched = (payload.reviews ?? [])
      .map(mapReview)
      .filter((r): r is ScrapedReview => r !== null);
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
