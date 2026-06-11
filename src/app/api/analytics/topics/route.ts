import { NextRequest, NextResponse } from "next/server";
import {
  filterReviews,
  keywordCloud,
  languageSplit,
  previousPeriodReviews,
  topicSummaries,
} from "@/lib/analytics";
import { parseReviewFilter } from "@/lib/api";

// GET /api/analytics/topics — topic frequency, sentiment, language split, keywords.
export function GET(req: NextRequest) {
  const filter = parseReviewFilter(req.nextUrl.searchParams);
  const reviews = filterReviews(filter);
  const previous = previousPeriodReviews(filter);
  return NextResponse.json({
    topics: topicSummaries(reviews, previous),
    languages: languageSplit(reviews),
    keywords: keywordCloud(reviews),
  });
}
