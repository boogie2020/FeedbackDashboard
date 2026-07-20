"use client";

import { Fragment, useMemo, useState } from "react";
import { PageHeader, FilterBar } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { SectionCard } from "@/components/ui/section-card";
import { Badge, PriorityBadge, StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { IMPROVEMENT_TASKS } from "@/lib/tasks";
import { hotelName } from "@/lib/hotels";
import { topicLabel } from "@/lib/topics";
import { formatDate, STATUS_LABELS } from "@/lib/format";
import { HOTEL_OPTIONS } from "@/lib/filter-options";
import type { HotelId, TaskStatus } from "@/lib/types";

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  ...(Object.keys(STATUS_LABELS) as TaskStatus[]).map((s) => ({
    value: s,
    label: STATUS_LABELS[s],
  })),
];

export default function TasksPage() {
  const [hotelId, setHotelId] = useState<HotelId | "all">("all");
  const [status, setStatus] = useState<TaskStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const tasks = useMemo(
    () =>
      IMPROVEMENT_TASKS.filter(
        (t) =>
          (hotelId === "all" || t.hotelId === hotelId) &&
          (status === "all" || t.status === status),
      ),
    [hotelId, status],
  );

  return (
    <>
      <PageHeader
        title="Improvement Tasks"
        description="Guest feedback turned into prioritised, owned actions."
      />

      <FilterBar>
        <Select label="Hotel" value={hotelId} options={HOTEL_OPTIONS} onChange={(v) => setHotelId(v as HotelId | "all")} />
        <Select label="Status" value={status} options={STATUS_OPTIONS} onChange={(v) => setStatus(v as TaskStatus | "all")} />
        <div className="ml-auto self-end text-xs text-muted">{tasks.length} tasks</div>
      </FilterBar>

      <SectionCard
        title="Prioritised tasks"
        subtitle="Priority = Frequency × Sentiment Severity × Rating Impact × Recency. Click a row for detail."
        bodyClassName="!px-0 !py-0"
      >
        {tasks.length === 0 ? (
          <EmptyState
            title={IMPROVEMENT_TASKS.length === 0 ? "No issues to act on" : "No tasks match"}
            message={
              // Tasks are derived from negative/mixed reviews, so an empty list
              // with no filters applied means the corpus contains no complaints
              // — not that the filters excluded everything.
              IMPROVEMENT_TASKS.length === 0
                ? "Tasks are generated from negative and mixed reviews. Every review collected so far is positive, so there is nothing to action yet."
                : "No improvement tasks match the selected filters."
            }
            icon="✅"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted">
                  <th className="py-2.5 pl-5 pr-3 font-medium">#</th>
                  <th className="py-2.5 pr-3 font-medium">Task</th>
                  <th className="py-2.5 pr-3 font-medium">Hotel</th>
                  <th className="py-2.5 pr-3 font-medium">Dept.</th>
                  <th className="py-2.5 pr-3 text-right font-medium">Neg.</th>
                  <th className="py-2.5 pr-3 text-right font-medium">Score</th>
                  <th className="py-2.5 pr-3 font-medium">Priority</th>
                  <th className="py-2.5 pr-3 font-medium">Status</th>
                  <th className="py-2.5 pr-5 font-medium">Due</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t, i) => {
                  const open = expanded === t.id;
                  return (
                    <Fragment key={t.id}>
                      <tr
                        onClick={() => setExpanded(open ? null : t.id)}
                        className={`cursor-pointer border-b border-border last:border-0 hover:bg-surface-muted ${open ? "bg-surface-muted" : ""}`}
                      >
                        <td className="py-3 pl-5 pr-3 font-semibold text-faint tabular-nums">{i + 1}</td>
                        <td className="py-3 pr-3">
                          <span className="flex items-center gap-1.5 font-medium text-foreground">
                            <span className="text-faint">{open ? "▾" : "▸"}</span>
                            {t.title}
                          </span>
                          <span className="ml-4 text-xs text-muted">{topicLabel(t.topic)}</span>
                        </td>
                        <td className="py-3 pr-3 text-muted">{hotelName(t.hotelId)}</td>
                        <td className="py-3 pr-3 text-muted">{t.department}</td>
                        <td className="py-3 pr-3 text-right tabular-nums text-negative">{t.negativeMentions}</td>
                        <td className="py-3 pr-3 text-right font-semibold tabular-nums">{t.priorityScore.toFixed(1)}</td>
                        <td className="py-3 pr-3"><PriorityBadge priority={t.priority} /></td>
                        <td className="py-3 pr-3"><StatusBadge status={t.status} /></td>
                        <td className="py-3 pr-5 text-muted whitespace-nowrap">
                          {t.dueDate ? formatDate(t.dueDate) : "—"}
                        </td>
                      </tr>
                      {open && (
                        <tr className="border-b border-border bg-surface-muted">
                          <td colSpan={9} className="px-5 py-4">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div className="space-y-3">
                                <div>
                                  <p className="text-xs font-semibold text-faint uppercase">Description</p>
                                  <p className="mt-1 text-sm text-foreground">{t.description}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-faint uppercase">Suggested action</p>
                                  <p className="mt-1 text-sm text-foreground">{t.suggestedAction}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-faint uppercase">Expected impact</p>
                                  <p className="mt-1 text-sm text-foreground">{t.expectedImpact}</p>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <Badge tone="brand">{t.department}</Badge>
                                  <Badge tone="neutral">Owner: {t.ownerName ?? "Unassigned"}</Badge>
                                  <Badge tone="neutral">{t.evidenceReviewIds.length} evidence reviews</Badge>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-faint uppercase">Example guest quotes</p>
                                <ul className="mt-1 space-y-2">
                                  {t.exampleQuotes.map((q, qi) => (
                                    <li
                                      key={qi}
                                      className="border-l-2 border-border-strong pl-3 text-sm italic text-muted"
                                    >
                                      “{q}”
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </>
  );
}
