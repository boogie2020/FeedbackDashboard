import { NextResponse } from "next/server";
import { REVIEWS } from "@/lib/reviews";
import { hotelName } from "@/lib/hotels";
import { analyzeReview } from "@/lib/ai/analyze";

// POST /api/reviews/:id/generate-response
// Body (optional): { language?: "th" | "en" }
// Returns a DRAFT manager response only — never auto-posted to any source.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const review = REVIEWS.find((r) => r.id === id);
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  const body = (await req.json().catch(() => ({}))) as { language?: string };
  const language = body.language ?? review.language ?? "en";

  try {
    const analysis = await analyzeReview({
      hotelName: hotelName(review.hotelId),
      rating: review.rating,
      text: review.text,
      language: review.language,
    });
    return NextResponse.json({
      reviewId: id,
      language,
      draft: analysis.suggestedResponse,
      autoPost: false, // human review required before posting
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Response generation failed", detail: String(err) },
      { status: 502 },
    );
  }
}
