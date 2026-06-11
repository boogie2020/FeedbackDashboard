import { NextResponse } from "next/server";
import { REVIEWS } from "@/lib/reviews";
import { hotelName, sourceName } from "@/lib/hotels";
import { analyzeReview } from "@/lib/ai/analyze";

// POST /api/reviews/:id/analyze — (re)run AI analysis for one review.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const review = REVIEWS.find((r) => r.id === id);
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  try {
    const analysis = await analyzeReview({
      hotelName: hotelName(review.hotelId),
      rating: review.rating,
      text: review.text,
      language: review.language,
      source: sourceName(review.sourceId),
    });
    return NextResponse.json({ reviewId: id, analysis });
  } catch (err) {
    // Zod validation or model failure — surface a clean error to the UI.
    return NextResponse.json(
      { error: "AI analysis failed", detail: String(err) },
      { status: 502 },
    );
  }
}
