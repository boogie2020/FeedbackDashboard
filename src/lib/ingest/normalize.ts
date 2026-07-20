/**
 * Shared normalisation helpers for turning provider payloads into the
 * `ScrapedReview` shape the dashboard already understands.
 */
import type { Language } from "../types";

/** Map a BCP-47 code from Google onto the app's narrow `Language` union. */
export function toLanguage(code: string | undefined): Language {
  if (!code) return "other";
  const base = code.toLowerCase().split("-")[0];
  if (base === "th") return "th";
  if (base === "en") return "en";
  if (base === "zh") return "zh";
  return "other";
}

/**
 * Google Business Profile returns bilingual comments in a single string:
 *
 *   (Translated by Google) Great food\n\n(Original) อาหารอร่อยมาก
 *
 * Split it so the dashboard gets the original text plus an English translation,
 * matching how the manually collected corpus is stored.
 */
export function splitTranslatedComment(comment: string): {
  text: string;
  translatedText?: string;
} {
  const marker = /\(Translated by Google\)\s*([\s\S]*?)\s*\(Original\)\s*([\s\S]*)/;
  const match = comment.match(marker);
  if (!match) return { text: comment.trim() };
  const [, translated, original] = match;
  return { text: original.trim(), translatedText: translated.trim() };
}

/** GBP star ratings arrive as an enum name rather than a number. */
const STAR_RATINGS: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export function starRatingToNumber(rating: string | undefined): number {
  return STAR_RATINGS[rating ?? ""] ?? 0;
}

/** Trim an RFC-3339 timestamp down to the ISO date the dashboard stores. */
export function toIsoDate(timestamp: string | undefined): string | undefined {
  if (!timestamp) return undefined;
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}
