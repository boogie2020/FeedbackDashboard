import { NextRequest, NextResponse } from "next/server";
import { dashboardOverview } from "@/lib/analytics";
import { parseReviewFilter } from "@/lib/api";

// GET /api/analytics/overview — KPIs, sentiment mix and hotel comparison.
export function GET(req: NextRequest) {
  const filter = parseReviewFilter(req.nextUrl.searchParams);
  return NextResponse.json(dashboardOverview(filter));
}
