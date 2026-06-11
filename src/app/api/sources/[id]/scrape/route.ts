import { NextResponse } from "next/server";
import { SOURCE_BY_ID } from "@/lib/hotels";
import { getScraper } from "@/lib/scraper";

// POST /api/sources/:id/scrape — trigger a (mock) scrape for one source.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const source = SOURCE_BY_ID[id];
  if (!source) {
    return NextResponse.json({ error: "Source not found" }, { status: 404 });
  }
  const scraper = getScraper(source.sourceType);
  const result = await scraper.scrape(source);
  return NextResponse.json(result, {
    status: result.status === "failed" ? 502 : 200,
  });
}
