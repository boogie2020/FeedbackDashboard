"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Shows the signed-in user and a logout button. */
export function UserMenu({ username }: { username: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initials = username.slice(0, 2).toUpperCase();

  const logout = async () => {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2.5">
      <span className="hidden text-sm text-muted sm:inline">{username}</span>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-strong">
        {initials}
      </span>
      <button
        onClick={logout}
        disabled={loading}
        className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted shadow-sm transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-60"
      >
        {loading ? "…" : "Log out"}
      </button>
    </div>
  );
}
