import { NextRequest, NextResponse } from "next/server";
import { filterReviews, sentimentSummary, sentimentTrend } from "@/lib/analytics";
import { parseReviewFilter } from "@/lib/api";

// GET /api/analytics/sentiment — sentiment distribution and trend over time.
export function GET(req: NextRequest) {
  const filter = parseReviewFilter(req.nextUrl.searchParams);
  const reviews = filterReviews(filter);
  return NextResponse.json({
    summary: sentimentSummary(reviews),
    trend: sentimentTrend(reviews),
  });
}
