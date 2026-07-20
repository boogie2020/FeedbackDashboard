/**
 * Google Business Profile review provider.
 *
 * Unlike Places this returns the FULL review history (paginated, 50 at a time)
 * and exposes the owner's replies, because it authenticates as the business
 * owner rather than as an anonymous API consumer.
 *
 * Requires, in this order:
 *   1. An OAuth client + refresh token with the `business.manage` scope.
 *   2. Google's approved API quota — the Business Profile APIs ship with a
 *      default quota of ZERO, so every call 429s until the access request at
 *      https://developers.google.com/my-business/content/prereqs is granted.
 *
 * See docs/google-reviews-api.md for the full setup walkthrough.
 */
import type { ReviewScraper, ScrapeResult, ScrapedReview } from "../scraper";
import { detectDuplicates, logScrape } from "../scraper";
import type { ReviewSource } from "../types";
import { businessProfileConfig } from "./config";
import { splitTranslatedComment, starRatingToNumber, toIsoDate, toLanguage } from "./normalize";

const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const ACCOUNTS_ENDPOINT = "https://mybusinessaccountmanagement.googleapis.com/v1/accounts";
const LOCATIONS_ENDPOINT = "https://mybusinessbusinessinformation.googleapis.com/v1";
/** Reviews still live on the legacy v4 surface; there is no v1 equivalent yet. */
const REVIEWS_ENDPOINT = "https://mybusiness.googleapis.com/v4";
const PAGE_SIZE = 50;
/** Safety valve so a misbehaving cursor can't loop forever. */
const MAX_PAGES = 40;

interface GbpReview {
  reviewId?: string;
  name?: string;
  reviewer?: { displayName?: string };
  starRating?: string;
  comment?: string;
  createTime?: string;
  reviewReply?: { comment?: string };
}

interface GbpReviewsPage {
  reviews?: GbpReview[];
  nextPageToken?: string;
  error?: { message?: string };
}

/** Exchange the long-lived refresh token for a short-lived access token. */
async function accessToken(): Promise<string> {
  const config = businessProfileConfig();
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  const payload = (await response.json()) as {
    access_token?: string;
    error_description?: string;
    error?: string;
  };
  if (!response.ok || !payload.access_token) {
    throw new Error(
      `OAuth token refresh failed: ${payload.error_description ?? payload.error ?? response.statusText}`,
    );
  }
  return payload.access_token;
}

async function googleGet<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const payload = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok) {
    const detail = payload.error?.message ?? response.statusText;
    if (response.status === 429) {
      throw new Error(
        `Business Profile API quota exceeded (${detail}). Has your API access request been approved?`,
      );
    }
    throw new Error(`Business Profile API ${response.status}: ${detail}`);
  }
  return payload;
}

/** First account the token can see, unless GOOGLE_GBP_ACCOUNT_ID pins one. */
async function resolveAccountId(token: string): Promise<string> {
  const config = businessProfileConfig();
  if (config.accountId) return config.accountId;

  const payload = await googleGet<{ accounts?: { name?: string }[] }>(
    ACCOUNTS_ENDPOINT,
    token,
  );
  const first = payload.accounts?.[0]?.name;
  if (!first) throw new Error("No Business Profile accounts visible to this token.");
  return first.replace(/^accounts\//, "");
}

/**
 * Find the GBP location whose `metadata.placeId` matches the source's Place ID.
 *
 * This is what lets a single Place ID drive both providers: the dashboard stores
 * one identifier per property and we resolve the GBP-specific one on demand.
 */
async function resolveLocationId(
  token: string,
  accountId: string,
  placeId: string,
): Promise<string> {
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(`${LOCATIONS_ENDPOINT}/accounts/${accountId}/locations`);
    url.searchParams.set("readMask", "name,title,metadata");
    url.searchParams.set("pageSize", "100");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const payload = await googleGet<{
      locations?: { name?: string; metadata?: { placeId?: string } }[];
      nextPageToken?: string;
    }>(url.toString(), token);

    const match = payload.locations?.find((l) => l.metadata?.placeId === placeId);
    if (match?.name) return match.name.replace(/^locations\//, "");

    pageToken = payload.nextPageToken;
    if (!pageToken) break;
  }
  throw new Error(`No Business Profile location found for place ID ${placeId}.`);
}

function mapReview(review: GbpReview, index: number): ScrapedReview | null {
  const comment = review.comment?.trim();
  if (!comment) return null; // rating-only review

  const { text, translatedText } = splitTranslatedComment(comment);
  return {
    externalId: review.reviewId ?? review.name ?? `gbp-unknown-${index}`,
    reviewerName: review.reviewer?.displayName ?? "Google user",
    rating: starRatingToNumber(review.starRating),
    text,
    translatedText,
    // GBP does not report a language code; infer it downstream from the text.
    language: toLanguage(undefined),
    reviewDate: toIsoDate(review.createTime),
    managerResponse: review.reviewReply?.comment,
  };
}

export class GoogleBusinessProfileReviewProvider implements ReviewScraper {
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
    if (!businessProfileConfig().configured) {
      return fail("Business Profile OAuth credentials are not set.");
    }

    const fetched: ScrapedReview[] = [];
    let partial = false;

    try {
      const token = await accessToken();
      const accountId = source.googleAccountId || (await resolveAccountId(token));
      const locationId =
        source.googleLocationId ||
        (source.placeId
          ? await resolveLocationId(token, accountId, source.placeId)
          : undefined);
      if (!locationId) {
        return fail(`Source ${source.id} has neither googleLocationId nor placeId.`);
      }

      let pageToken: string | undefined;
      let page = 0;
      for (; page < MAX_PAGES; page++) {
        const url = new URL(
          `${REVIEWS_ENDPOINT}/accounts/${accountId}/locations/${locationId}/reviews`,
        );
        url.searchParams.set("pageSize", String(PAGE_SIZE));
        if (pageToken) url.searchParams.set("pageToken", pageToken);

        const payload = await googleGet<GbpReviewsPage>(url.toString(), token);
        for (const [i, review] of (payload.reviews ?? []).entries()) {
          const mapped = mapReview(review, fetched.length + i);
          if (mapped) fetched.push(mapped);
        }

        pageToken = payload.nextPageToken;
        if (!pageToken) break;
      }
      // Ran out of page budget with a cursor still pending — report honestly.
      if (pageToken && page >= MAX_PAGES - 1) partial = true;
    } catch (error) {
      return fail((error as Error).message);
    }

    const { unique, duplicates } = detectDuplicates(source.id, fetched);
    const result: ScrapeResult = {
      sourceId: source.id,
      status: partial ? "partial" : "success",
      fetched: fetched.length,
      added: unique.length,
      duplicates,
      error: partial ? `Stopped after ${MAX_PAGES} pages; more reviews remain.` : undefined,
      scrapedAt,
      reviews: unique,
    };
    logScrape(result);
    return result;
  }
}
