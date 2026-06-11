import { NextRequest, NextResponse } from "next/server";
import { filterReviews } from "@/lib/analytics";
import { parseReviewFilter } from "@/lib/api";

// GET /api/reviews?hotelId=&range=&sentiment=&topic=&sourceType=&rating=&search=
export function GET(req: NextRequest) {
  const filter = parseReviewFilter(req.nextUrl.searchParams);
  const reviews = filterReviews(filter).sort(
    (a, b) => +new Date(b.reviewDate) - +new Date(a.reviewDate),
  );
  return NextResponse.json({ count: reviews.length, reviews });
}
