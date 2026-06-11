import type { ReactNode } from "react";

/** Empty state — used when filters return no data (docs/design.md §7). */
export function EmptyState({
  title = "No reviews found",
  message = "No reviews match the selected filters. Try expanding the date range or selecting all sources.",
  icon = "🔍",
  action,
}: {
  title?: string;
  message?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="text-3xl" aria-hidden>
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Loading skeleton block. */
export function LoadingState({
  message = "Collecting latest review data…",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-border-strong border-t-brand" />
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}

/** Error / scrape-failure state. */
export function ErrorState({
  title = "Some review sources could not be updated",
  message = "Showing the last available data. Try refreshing the source again later.",
  action,
}: {
  title?: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="text-3xl" aria-hidden>
        ⚠️
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
