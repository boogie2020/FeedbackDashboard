import type { SelectOption } from "@/components/ui/select";
import { HOTELS } from "./hotels";
import { TOPIC_LABELS } from "./topics";
import type { Topic } from "./types";

export const HOTEL_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Properties" },
  ...HOTELS.map((h) => ({
    value: h.id,
    label: h.entityType === "restaurant" ? `🍽 ${h.name}` : h.name,
  })),
];

export const RANGE_OPTIONS: SelectOption[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "ytd", label: "Year to date" },
  { value: "all", label: "All time" },
];

export const SOURCE_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Sources" },
  { value: "google_travel", label: "Google Travel" },
  { value: "google_business", label: "Google Business / Search" },
  { value: "manual_import", label: "Manual Import" },
  { value: "other", label: "Other" },
];

export const SENTIMENT_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Sentiment" },
  { value: "positive", label: "Positive" },
  { value: "mixed", label: "Mixed" },
  { value: "neutral", label: "Neutral" },
  { value: "negative", label: "Negative" },
];

export const LANGUAGE_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Languages" },
  { value: "th", label: "Thai" },
  { value: "en", label: "English" },
  { value: "zh", label: "Chinese" },
  { value: "other", label: "Other" },
];

export const RATING_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

export const TOPIC_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Topics" },
  ...(Object.keys(TOPIC_LABELS) as Topic[]).map((t) => ({
    value: t,
    label: TOPIC_LABELS[t],
  })),
];
