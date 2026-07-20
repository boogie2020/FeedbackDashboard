/**
 * Review ingestion factory.
 *
 * Replaces ad-hoc page scraping with the official Google APIs while keeping the
 * existing `ReviewScraper` contract, so the dashboard, analytics, and duplicate
 * detection are untouched by the swap.
 *
 * Provider precedence per source:
 *   1. Business Profile — full history + owner replies (needs OAuth + quota).
 *   2. Places API (New) — up to 5 reviews, needs only an API key.
 *   3. Mock scraper — nothing configured; keeps local dev working offline.
 */
import type { ReviewScraper } from "../scraper";
import { getScraper } from "../scraper";
import type { ReviewSource } from "../types";
import { businessProfileConfig, placesConfig } from "./config";
import { GoogleBusinessProfileReviewProvider } from "./google-business";
import { GooglePlacesReviewProvider } from "./google-places";

export type ProviderKind = "google_business_profile" | "google_places" | "mock";

/** Which provider a source will actually use, and why. */
export function resolveProviderKind(source: ReviewSource): ProviderKind {
  const hasGbpTarget = Boolean(source.googleLocationId || source.placeId);
  if (businessProfileConfig().configured && hasGbpTarget) {
    return "google_business_profile";
  }
  if (placesConfig().configured && source.placeId) {
    return "google_places";
  }
  return "mock";
}

export function getReviewProvider(source: ReviewSource): ReviewScraper {
  switch (resolveProviderKind(source)) {
    case "google_business_profile":
      return new GoogleBusinessProfileReviewProvider();
    case "google_places":
      return new GooglePlacesReviewProvider();
    default:
      return getScraper(source.sourceType);
  }
}

const PROVIDER_LABELS: Record<ProviderKind, string> = {
  google_business_profile: "Google Business Profile API (full history)",
  google_places: "Google Places API (up to 5 reviews)",
  mock: "Mock data (no API configured)",
};

export function providerLabel(kind: ProviderKind): string {
  return PROVIDER_LABELS[kind];
}

export { businessProfileConfig, placesConfig } from "./config";
