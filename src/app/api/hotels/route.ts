import { NextResponse } from "next/server";
import { HOTELS } from "@/lib/hotels";

// GET /api/hotels — list the configured hotels.
export function GET() {
  return NextResponse.json({ hotels: HOTELS });
}
