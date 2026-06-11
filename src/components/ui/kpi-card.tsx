import type { ReactNode } from "react";

/** A single KPI tile: label, big value, optional delta and helper note. */
export function KpiCard({
  label,
  value,
  unit,
  delta,
  note,
  tone = "default",
  icon,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: { value: string; direction: "up" | "down" | "flat"; good?: boolean };
  note?: string;
  tone?: "default" | "positive" | "negative" | "warning";
  icon?: ReactNode;
}) {
  const valueTone =
    tone === "positive"
      ? "text-positive"
      : tone === "negative"
        ? "text-negative"
        : tone === "warning"
          ? "text-warning"
          : "text-foreground";

  const deltaTone = delta
    ? delta.good
      ? "text-positive"
      : delta.good === false
        ? "text-negative"
        : "text-muted"
    : "";
  const arrow =
    delta?.direction === "up" ? "↑" : delta?.direction === "down" ? "↓" : "→";

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface px-4 py-3.5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className={`text-2xl font-semibold tabular-nums ${valueTone}`}>
          {value}
        </span>
        {unit && <span className="text-sm text-muted">{unit}</span>}
      </div>
      <div className="mt-1 flex items-center gap-2">
        {delta && (
          <span className={`text-xs font-medium ${deltaTone}`}>
            <span aria-hidden>{arrow}</span> {delta.value}
          </span>
        )}
        {note && <span className="text-xs text-faint">{note}</span>}
      </div>
    </div>
  );
}
