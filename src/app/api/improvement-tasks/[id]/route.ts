import { NextRequest, NextResponse } from "next/server";
import { IMPROVEMENT_TASKS } from "@/lib/tasks";

// PATCH /api/improvement-tasks/:id — update status / owner / due date (stub).
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const existing = IMPROVEMENT_TASKS.find((t) => t.id === id);
  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  const patch = await req.json().catch(() => ({}));
  // NOTE: returns the merged record; real persistence arrives with Prisma.
  return NextResponse.json({ task: { ...existing, ...patch } });
}
