import { HOTELS, hotelName } from "./hotels";
import { REVIEWS } from "./reviews";
import { TODAY } from "./format";
import { departmentForTopic, topicLabel } from "./topics";
import type {
  DashboardOverview,
  DateRangeKey,
  HotelComparisonRow,
  HotelId,
  Priority,
  Review,
  Sentiment,
  SentimentSummary,
  Topic,
  TopicSummary,
  TrendPoint,
} from "./types";

export interface ReviewFilter {
  hotelId?: HotelId | "all";
  range?: DateRangeKey;
  sentiment?: Sentiment | "all";
  topic?: Topic | "all";
  sourceType?: Review["sourceType"] | "all";
  language?: Review["language"] | "all";
  rating?: number | "all";
  hasResponse?: boolean;
  criticalOnly?: boolean;
  search?: string;
}

const DAY = 86_400_000;

function rangeStart(range: DateRangeKey | undefined, now: Date): number {
  switch (range) {
    case "7d":
      return now.getTime() - 7 * DAY;
    case "30d":
      return now.getTime() - 30 * DAY;
    case "90d":
      return now.getTime() - 90 * DAY;
    case "ytd":
      return new Date(now.getFullYear(), 0, 1).getTime();
    default:
      return -Infinity;
  }
}

/** Apply the standard dashboard filters to the mock review corpus. */
export function filterReviews(
  filter: ReviewFilter = {},
  reviews: Review[] = REVIEWS,
  now: Date = TODAY,
): Review[] {
  const start = rangeStart(filter.range, now);
  const search = filter.search?.trim().toLowerCase();

  return reviews.filter((r) => {
    if (filter.hotelId && filter.hotelId !== "all" && r.hotelId !== filter.hotelId)
      return false;
    if (start !== -Infinity && new Date(r.reviewDate).getTime() < start) return false;
    if (
      filter.sentiment &&
      filter.sentiment !== "all" &&
      r.analysis.sentiment !== filter.sentiment
    )
      return false;
    if (filter.topic && filter.topic !== "all" && !r.analysis.topics.includes(filter.topic))
      return false;
    if (
      filter.sourceType &&
      filter.sourceType !== "all" &&
      r.sourceType !== filter.sourceType
    )
      return false;
    if (filter.language && filter.language !== "all" && r.language !== filter.language)
      return false;
    if (filter.rating && filter.rating !== "all" && r.rating !== filter.rating)
      return false;
    if (filter.hasResponse !== undefined) {
      const has = Boolean(r.managerResponse);
      if (has !== filter.hasResponse) return false;
    }
    if (filter.criticalOnly && r.analysis.urgency !== "critical") return false;
    if (search) {
      const haystack = `${r.text} ${r.translatedText ?? ""} ${r.reviewerName}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

export function averageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

export function sentimentSummary(reviews: Review[]): SentimentSummary {
  const s: SentimentSummary = {
    positive: 0,
    neutral: 0,
    negative: 0,
    mixed: 0,
    total: reviews.length,
  };
  for (const r of reviews) s[r.analysis.sentiment]++;
  return s;
}

/** Positive share treats "mixed" as half-positive for a friendlier headline number. */
export function positivePct(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const s = sentimentSummary(reviews);
  return ((s.positive + s.mixed * 0.5) / s.total) * 100;
}

export function negativePct(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const s = sentimentSummary(reviews);
  return ((s.negative + s.mixed * 0.5) / s.total) * 100;
}

export function avgSentimentScore(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.analysis.sentimentScore, 0) / reviews.length;
}

export function criticalCount(reviews: Review[]): number {
  return reviews.filter((r) => r.analysis.urgency === "critical").length;
}

export function responseRate(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return (reviews.filter((r) => r.managerResponse).length / reviews.length) * 100;
}

function newReviewsCount(reviews: Review[], now: Date, days = 30): number {
  const start = now.getTime() - days * DAY;
  return reviews.filter((r) => new Date(r.reviewDate).getTime() >= start).length;
}

// ─────────────────────────── Topic analytics ───────────────────────────

function dominantSentiment(pos: number, neu: number, neg: number): Sentiment {
  const max = Math.max(pos, neu, neg);
  if (max === 0) return "neutral";
  if (neg === max && neg >= pos) return "negative";
  if (pos === max) return "positive";
  return "mixed";
}

export function topicSummaries(
  reviews: Review[],
  previous?: Review[],
): TopicSummary[] {
  const counts = new Map<
    Topic,
    { mentions: number; pos: number; neu: number; neg: number; ratingSum: number }
  >();

  const tally = (rs: Review[], map: Map<Topic, number>) => {
    for (const r of rs)
      for (const t of r.analysis.topics) map.set(t, (map.get(t) ?? 0) + 1);
  };

  for (const r of reviews) {
    for (const t of r.analysis.topics) {
      const e =
        counts.get(t) ?? { mentions: 0, pos: 0, neu: 0, neg: 0, ratingSum: 0 };
      e.mentions++;
      e.ratingSum += r.rating;
      const s = r.analysis.sentiment;
      if (s === "positive") e.pos++;
      else if (s === "negative") e.neg++;
      else e.neu++; // neutral + mixed bucket for the breakdown bar
      counts.set(t, e);
    }
  }

  const prevCounts = new Map<Topic, number>();
  if (previous) tally(previous, prevCounts);

  return Array.from(counts.entries())
    .map(([topic, e]) => {
      const prev = prevCounts.get(topic) ?? 0;
      const changePct =
        prev === 0 ? (e.mentions > 0 ? 100 : 0) : ((e.mentions - prev) / prev) * 100;
      return {
        topic,
        label: topicLabel(topic),
        mentions: e.mentions,
        positive: e.pos,
        neutral: e.neu,
        negative: e.neg,
        dominantSentiment: dominantSentiment(e.pos, e.neu, e.neg),
        changePct: Math.round(changePct),
        avgRatingWhenMentioned: e.ratingSum / e.mentions,
        department: departmentForTopic(topic),
      } satisfies TopicSummary;
    })
    .sort((a, b) => b.mentions - a.mentions);
}

export function languageSplit(reviews: Review[]): { language: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of reviews) map.set(r.language, (map.get(r.language) ?? 0) + 1);
  return Array.from(map.entries()).map(([language, count]) => ({ language, count }));
}

/**
 * Lightweight keyword cloud. Splits Thai/English text on whitespace and common
 * punctuation, drops generic stop-words, and counts the rest. A production
 * build would use proper Thai word segmentation.
 */
const STOP_WORDS = new Set([
  "the", "and", "was", "were", "with", "for", "but", "our", "had", "has", "are",
  "you", "your", "they", "this", "that", "very", "really", "just", "all", "out",
  "got", "get", "would", "could", "hotel", "room", "rooms", "stay", "stayed",
  "good", "nice", "great", "the", "a", "an", "to", "of", "in", "on", "at", "is",
  "it", "we", "us", "i", "so", "my", "me", "as", "be", "from", "have", "not",
  "ห้อง", "พัก", "โรงแรม", "มาก", "และ", "แต่", "ที่", "ดี", "เลย", "ได้", "มี", "ไม่",
]);

export function keywordCloud(reviews: Review[], limit = 28): { word: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of reviews) {
    const tokens = r.text
      .toLowerCase()
      .replace(/[.,!?;:"'’“”()\/]/g, " ")
      .split(/\s+/);
    for (const raw of tokens) {
      const w = raw.trim();
      if (w.length < 3) continue;
      if (STOP_WORDS.has(w)) continue;
      if (/^\d+$/.test(w)) continue;
      map.set(w, (map.get(w) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([word, count]) => ({ word, count }))
    .filter((k) => k.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

// ─────────────────────────── Trends ───────────────────────────

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Average rating per month per hotel (for the rating trend line chart). */
export function ratingTrendByHotel(
  reviews: Review[] = REVIEWS,
  hotelIds: HotelId[] = HOTELS.map((h) => h.id),
): TrendPoint[] {
  const byMonth = new Map<string, Map<HotelId, { sum: number; n: number }>>();
  for (const r of reviews) {
    if (!hotelIds.includes(r.hotelId)) continue;
    const d = new Date(r.reviewDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const hm = byMonth.get(key) ?? new Map();
    const e = hm.get(r.hotelId) ?? { sum: 0, n: 0 };
    e.sum += r.rating;
    e.n++;
    hm.set(r.hotelId, e);
    byMonth.set(key, hm);
  }
  return Array.from(byMonth.keys())
    .sort()
    .map((key) => {
      const [y, m] = key.split("-").map(Number);
      const point: TrendPoint = { date: `${key}-01`, label: MONTHS[m - 1] };
      const hm = byMonth.get(key)!;
      for (const id of hotelIds) {
        const e = hm.get(id);
        if (e) point[hotelName(id)] = Number((e.sum / e.n).toFixed(2));
      }
      return point;
    });
}

/** Mentions per month for a given set of topics (multi-line topic trend). */
export function topicMentionTrend(reviews: Review[], topics: Topic[]): TrendPoint[] {
  const byMonth = new Map<string, Map<Topic, number>>();
  for (const r of reviews) {
    const d = new Date(r.reviewDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const tm = byMonth.get(key) ?? new Map<Topic, number>();
    for (const t of r.analysis.topics) {
      if (!topics.includes(t)) continue;
      tm.set(t, (tm.get(t) ?? 0) + 1);
    }
    byMonth.set(key, tm);
  }
  return Array.from(byMonth.keys())
    .sort()
    .map((key) => {
      const [, m] = key.split("-").map(Number);
      const point: TrendPoint = { date: `${key}-01`, label: MONTHS[m - 1] };
      const tm = byMonth.get(key)!;
      for (const t of topics) point[topicLabel(t)] = tm.get(t) ?? 0;
      return point;
    });
}

/** Reviews in the period immediately before the given range (same length). */
export function previousPeriodReviews(
  filter: ReviewFilter,
  reviews: Review[] = REVIEWS,
  now: Date = TODAY,
): Review[] {
  const windowDays =
    filter.range === "7d"
      ? 7
      : filter.range === "30d"
        ? 30
        : filter.range === "90d"
          ? 90
          : 0;
  if (windowDays === 0) return [];
  const end = now.getTime() - windowDays * DAY;
  const start = end - windowDays * DAY;
  const base = filterReviews({ ...filter, range: "all" }, reviews, now);
  return base.filter((r) => {
    const t = new Date(r.reviewDate).getTime();
    return t >= start && t < end;
  });
}

/** Sentiment counts per month (for the stacked sentiment trend chart). */
export function sentimentTrend(reviews: Review[]): TrendPoint[] {
  const byMonth = new Map<string, { positive: number; neutral: number; negative: number }>();
  for (const r of reviews) {
    const d = new Date(r.reviewDate);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const e = byMonth.get(key) ?? { positive: 0, neutral: 0, negative: 0 };
    const s = r.analysis.sentiment;
    if (s === "positive") e.positive++;
    else if (s === "negative") e.negative++;
    else e.neutral++;
    byMonth.set(key, e);
  }
  return Array.from(byMonth.keys())
    .sort()
    .map((key) => {
      const [, m] = key.split("-").map(Number);
      const e = byMonth.get(key)!;
      return { date: `${key}-01`, label: MONTHS[m - 1], ...e } satisfies TrendPoint;
    });
}

// ─────────────────────────── Hotel comparison ───────────────────────────

export function hotelComparison(reviews: Review[] = REVIEWS): HotelComparisonRow[] {
  return HOTELS.map((hotel) => {
    const rs = reviews.filter((r) => r.hotelId === hotel.id);
    const topics = topicSummaries(rs);
    const topNegative = topics
      .filter((t) => t.dominantSentiment === "negative" || t.negative > 0)
      .sort((a, b) => b.negative - a.negative)[0];
    const trend = ratingTrendDirection(rs);
    return {
      hotelId: hotel.id,
      hotel: hotel.name,
      avgRating: Number(averageRating(rs).toFixed(2)),
      reviews: rs.length,
      positivePct: Math.round(positivePct(rs)),
      negativePct: Math.round(negativePct(rs)),
      topIssue: topNegative ? topNegative.label : "—",
      trend,
    } satisfies HotelComparisonRow;
  });
}

/** Compare avg rating of the most recent third of reviews vs the oldest third. */
function ratingTrendDirection(reviews: Review[]): HotelComparisonRow["trend"] {
  if (reviews.length < 3) return "Stable";
  const sorted = [...reviews].sort(
    (a, b) => new Date(a.reviewDate).getTime() - new Date(b.reviewDate).getTime(),
  );
  const third = Math.max(1, Math.floor(sorted.length / 3));
  const older = averageRating(sorted.slice(0, third));
  const recent = averageRating(sorted.slice(-third));
  const delta = recent - older;
  if (delta > 0.15) return "Improving";
  if (delta < -0.15) return "Declining";
  return "Stable";
}

// ─────────────────────────── Overview ───────────────────────────

export function dashboardOverview(
  filter: ReviewFilter = {},
  now: Date = TODAY,
): DashboardOverview {
  const reviews = filterReviews(filter, REVIEWS, now);
  return {
    avgRating: Number(averageRating(reviews).toFixed(2)),
    totalReviews: reviews.length,
    newReviews: newReviewsCount(reviews, now),
    positivePct: Math.round(positivePct(reviews)),
    negativePct: Math.round(negativePct(reviews)),
    responseRate: Math.round(responseRate(reviews)),
    criticalIssues: criticalCount(reviews),
    avgSentiment: Number(avgSentimentScore(reviews).toFixed(2)),
    sentiment: sentimentSummary(reviews),
    comparison: hotelComparison(reviews),
  };
}

// ─────────────────────────── Priority scoring ───────────────────────────

const SENTIMENT_SEVERITY: Record<Sentiment, number> = {
  positive: 0,
  neutral: 0.3,
  mixed: 0.6,
  negative: 1.0,
};

function ratingImpact(rating: number): number {
  switch (rating) {
    case 5:
      return 0.1;
    case 4:
      return 0.3;
    case 3:
      return 0.6;
    case 2:
      return 0.8;
    default:
      return 1.0;
  }
}

function recencyWeight(reviewDate: string, now: Date): number {
  const days = (now.getTime() - new Date(reviewDate).getTime()) / DAY;
  if (days <= 7) return 1.3;
  if (days <= 30) return 1.1;
  return 1.0;
}

/**
 * Priority Score = Frequency Score × Sentiment Severity × Rating Impact × Recency Weight
 * (docs/project_context.md §8). Computed over the evidence reviews backing a task:
 * frequency is the negative-mention count, and severity / impact / recency are
 * averaged across that evidence.
 */
export function computePriorityScore(
  evidence: Review[],
  now: Date = TODAY,
): number {
  if (evidence.length === 0) return 0;
  const frequencyScore = evidence.length; // count of supporting mentions
  const avg = (fn: (r: Review) => number) =>
    evidence.reduce((s, r) => s + fn(r), 0) / evidence.length;
  const severity = avg((r) => SENTIMENT_SEVERITY[r.analysis.sentiment]);
  const impact = avg((r) => ratingImpact(r.rating));
  const recency = avg((r) => recencyWeight(r.reviewDate, now));
  return Number((frequencyScore * severity * impact * recency).toFixed(2));
}

export function priorityLabel(score: number): Priority {
  if (score >= 8) return "critical";
  if (score >= 4) return "high";
  if (score >= 1.5) return "medium";
  return "low";
}
