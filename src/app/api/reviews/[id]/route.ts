import { NextResponse } from "next/server";
import { REVIEWS } from "@/lib/reviews";

// GET /api/reviews/:id — a single review with its analysis.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const review = REVIEWS.find((r) => r.id === id);
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  return NextResponse.json({ review });
}
