import type { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { Sidebar } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

/**
 * Shell shared by all dashboard + settings pages: persistent left sidebar,
 * a compact top bar (with mobile nav), and a scrollable content area.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const username = (await verifySessionToken(token)) ?? "user";
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border bg-surface/80 px-5 py-3 backdrop-blur">
          <div className="flex items-center gap-2 md:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-sm font-bold text-white">
              リ
            </span>
            <span className="text-sm font-semibold">Guest Feedback</span>
          </div>
          <nav className="flex items-center gap-3 text-sm text-muted md:hidden">
            <Link href="/dashboard">Overview</Link>
            <Link href="/dashboard/topics">Topics</Link>
            <Link href="/dashboard/tasks">Tasks</Link>
            <Link href="/dashboard/reviews">Reviews</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-faint sm:inline">
              Last updated 11 Jun 2026, 09:25
            </span>
            <UserMenu username={username} />
          </div>
        </header>
        <main className="flex-1 px-5 py-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
