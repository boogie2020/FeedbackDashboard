import { NextRequest, NextResponse } from "next/server";
import { filterReviews, hotelComparison } from "@/lib/analytics";
import { parseReviewFilter } from "@/lib/api";

// GET /api/analytics/hotel-comparison — per-hotel rating, volume, sentiment, trend.
export function GET(req: NextRequest) {
  const filter = parseReviewFilter(req.nextUrl.searchParams);
  // Drop the hotel filter so all four properties always appear.
  const reviews = filterReviews({ ...filter, hotelId: "all" });
  return NextResponse.json({ comparison: hotelComparison(reviews) });
}
