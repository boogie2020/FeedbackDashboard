import { NextResponse } from "next/server";
import { SOURCE_BY_ID } from "@/lib/hotels";
import { getReviewProvider, providerLabel, resolveProviderKind } from "@/lib/ingest";

// POST /api/sources/:id/scrape — pull reviews for one source via the official
// Google APIs, falling back to mock data when nothing is configured.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const source = SOURCE_BY_ID[id];
  if (!source) {
    return NextResponse.json({ error: "Source not found" }, { status: 404 });
  }
  const kind = resolveProviderKind(source);
  const result = await getReviewProvider(source).scrape(source);
  return NextResponse.json(
    { ...result, provider: kind, providerLabel: providerLabel(kind) },
    { status: result.status === "failed" ? 502 : 200 },
  );
}
