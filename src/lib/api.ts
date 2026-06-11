import type { ReviewFilter } from "./analytics";
import type {
  DateRangeKey,
  HotelId,
  Language,
  Sentiment,
  SourceType,
  Topic,
} from "./types";

/** Parse the standard dashboard query parameters into a ReviewFilter. */
export function parseReviewFilter(searchParams: URLSearchParams): ReviewFilter {
  const get = (k: string) => searchParams.get(k) ?? undefined;
  const ratingRaw = get("rating");
  return {
    hotelId: (get("hotelId") as HotelId | "all") ?? "all",
    range: (get("range") as DateRangeKey) ?? "all",
    sentiment: (get("sentiment") as Sentiment | "all") ?? "all",
    topic: (get("topic") as Topic | "all") ?? "all",
    sourceType: (get("sourceType") as SourceType | "all") ?? "all",
    language: (get("language") as Language | "all") ?? "all",
    rating: ratingRaw ? Number(ratingRaw) : "all",
    search: get("search"),
  };
}
