import type { Language, Sentiment, Priority, TaskStatus, Urgency } from "./types";

/** "2026-06-09" -> "9 Jun 2026" */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Relative-ish label, e.g. "today", "3 days ago", "2 weeks ago". */
export function relativeDate(iso: string, now: Date = TODAY): string {
  const d = new Date(iso);
  const days = Math.round((now.getTime() - d.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.round(days / 7)} weeks ago`;
  if (days < 365) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

export function formatPct(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

export function formatSigned(value: number, digits = 0): string {
  const s = value.toFixed(digits);
  return value > 0 ? `+${s}` : s;
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  th: "Thai",
  en: "English",
  zh: "Chinese",
  other: "Other",
};

export const SENTIMENT_LABELS: Record<Sentiment, string> = {
  positive: "Positive",
  neutral: "Neutral",
  negative: "Negative",
  mixed: "Mixed",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  new: "New",
  in_review: "In Review",
  planned: "Planned",
  in_progress: "In Progress",
  completed: "Completed",
  ignored: "Ignored",
};

/** The prototype's "now". Keeping this fixed makes the mock data deterministic. */
export const TODAY = new Date("2026-06-11T12:00:00.000Z");
