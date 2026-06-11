import { NextRequest, NextResponse } from "next/server";
import { IMPROVEMENT_TASKS } from "@/lib/tasks";
import type { TaskStatus } from "@/lib/types";

// GET /api/improvement-tasks?hotelId=&status= — list prioritised tasks.
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const hotelId = sp.get("hotelId");
  const status = sp.get("status");
  const tasks = IMPROVEMENT_TASKS.filter(
    (t) =>
      (!hotelId || hotelId === "all" || t.hotelId === hotelId) &&
      (!status || status === "all" || t.status === status),
  );
  return NextResponse.json({ count: tasks.length, tasks });
}

// POST /api/improvement-tasks — create a task (stub: echoes a generated record).
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const task = {
    id: `t${Date.now()}`,
    status: "new" as TaskStatus,
    priority: "medium",
    priorityScore: 0,
    negativeMentions: 0,
    evidenceReviewIds: [],
    exampleQuotes: [],
    ...body,
  };
  // NOTE: persistence happens once the Prisma layer is wired up (Milestone 2).
  return NextResponse.json({ task }, { status: 201 });
}
