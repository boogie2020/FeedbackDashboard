"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader, FilterBar } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { KpiCard } from "@/components/ui/kpi-card";
import { SectionCard } from "@/components/ui/section-card";
import { Badge, PriorityBadge, StatusBadge, TrendBadge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { EmptyState } from "@/components/ui/states";
import { RatingTrendChart } from "@/components/charts/rating-trend-chart";
import { SentimentTrendChart } from "@/components/charts/sentiment-trend-chart";
import {
  averageRating,
  criticalCount,
  filterReviews,
  hotelComparison,
  negativePct,
  positivePct,
  ratingTrendByHotel,
  responseRate,
  sentimentTrend,
  avgSentimentScore,
} from "@/lib/analytics";
import { REVIEWS } from "@/lib/reviews";
import { IMPROVEMENT_TASKS } from "@/lib/tasks";
import { HOTELS, hotelName } from "@/lib/hotels";
import { formatPct, relativeDate } from "@/lib/format";
import {
  HOTEL_OPTIONS,
  RANGE_OPTIONS,
  SOURCE_OPTIONS,
} from "@/lib/filter-options";
import type { DateRangeKey, HotelId, Review } from "@/lib/types";

export default function OverviewPage() {
  const [hotelId, setHotelId] = useState<HotelId | "all">("all");
  // All-time by default: the real corpus is sparse and skews older (34 of 36
  // reviews are more than 90 days old), so a 90d default renders a near-empty
  // overview. Matches the topics page.
  const [range, setRange] = useState<DateRangeKey>("all");
  const [sourceType, setSourceType] = useState<Review["sourceType"] | "all">("all");

  // KPIs: scoped by hotel + range + source.
  const scoped = useMemo(
    () => filterReviews({ hotelId, range, sourceType }),
    [hotelId, range, sourceType],
  );
  // Comparison: all hotels, scoped by range + source only.
  const comparison = useMemo(
    () => hotelComparison(filterReviews({ range, sourceType })),
    [range, sourceType],
  );
  // Trends: full history (ignore range) so the lines have context.
  const trendReviews = useMemo(
    () => filterReviews({ hotelId, sourceType }),
    [hotelId, sourceType],
  );
  const trendHotelIds = hotelId === "all" ? HOTELS.map((h) => h.id) : [hotelId];
  const ratingTrend = useMemo(
    () => ratingTrendByHotel(trendReviews, trendHotelIds),
    [trendReviews, trendHotelIds],
  );
  const sentTrend = useMemo(() => sentimentTrend(trendReviews), [trendReviews]);

  const topTasks = useMemo(
    () =>
      IMPROVEMENT_TASKS.filter((t) => hotelId === "all" || t.hotelId === hotelId).slice(0, 5),
    [hotelId],
  );

  const recentNegative = useMemo(
    () =>
      [...scoped]
        .filter((r) => r.analysis.sentiment === "negative" || r.rating <= 2)
        .sort((a, b) => +new Date(b.reviewDate) - +new Date(a.reviewDate))
        .slice(0, 5),
    [scoped],
  );

  const empty = scoped.length === 0;

  return (
    <>
      <PageHeader
        title="Executive Overview"
        description="Reputation health across all six Chiang Mai properties — 4 hotels and 2 restaurants."
      />

      <FilterBar>
        <Select
          label="Hotel"
          value={hotelId}
          options={HOTEL_OPTIONS}
          onChange={(v) => setHotelId(v as HotelId | "all")}
        />
        <Select
          label="Date range"
          value={range}
          options={RANGE_OPTIONS}
          onChange={(v) => setRange(v as DateRangeKey)}
        />
        <Select
          label="Source"
          value={sourceType}
          options={SOURCE_OPTIONS}
          onChange={(v) => setSourceType(v as Review["sourceType"] | "all")}
        />
        <div className="ml-auto self-end text-xs text-muted">
          {scoped.length} reviews in view
        </div>
      </FilterBar>

      {empty ? (
        <SectionCard>
          <EmptyState />
        </SectionCard>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <KpiCard
              label="Average rating"
              value={averageRating(scoped).toFixed(2)}
              note="out of 5"
            />
            <KpiCard label="Total reviews" value={scoped.length} note="in selected period" />
            <KpiCard
              label="Positive feedback"
              value={formatPct(positivePct(scoped))}
              tone="positive"
            />
            <KpiCard
              label="Negative feedback"
              value={formatPct(negativePct(scoped))}
              tone="negative"
            />
            <KpiCard
              label="Response rate"
              value={formatPct(responseRate(scoped))}
              note="of reviews answered"
            />
            <KpiCard
              label="Critical issues"
              value={criticalCount(scoped)}
              tone="warning"
              note="need attention"
            />
            <KpiCard
              label="Avg sentiment"
              value={avgSentimentScore(scoped).toFixed(2)}
              note="−1 to +1"
            />
            <KpiCard
              label="Improvement tasks"
              value={topTasks.length}
              note="open & tracked"
            />
          </div>

          {/* Comparison table */}
          <SectionCard
            title="Cross-property comparison"
            subtitle="How the six properties stack up in the selected window."
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted">
                    <th className="py-2 pr-3 font-medium">Property</th>
                    <th className="py-2 pr-3 text-right font-medium">Avg Rating</th>
                    <th className="py-2 pr-3 text-right font-medium">Reviews</th>
                    <th className="py-2 pr-3 text-right font-medium">Positive</th>
                    <th className="py-2 pr-3 text-right font-medium">Negative</th>
                    <th className="py-2 pr-3 font-medium">Top Issue</th>
                    <th className="py-2 font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr
                      key={row.hotelId}
                      className="border-b border-border last:border-0 hover:bg-surface-muted"
                    >
                      <td className="py-2.5 pr-3 font-medium">
                        <Link
                          href={`/dashboard/hotels/${row.hotelId}`}
                          className="hover:text-brand hover:underline"
                        >
                          {row.hotel}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-right">
                        {row.reviews ? <RatingStars rating={row.avgRating} showValue /> : "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{row.reviews}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums text-positive">
                        {row.reviews ? formatPct(row.positivePct) : "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums text-negative">
                        {row.reviews ? formatPct(row.negativePct) : "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-muted">{row.topIssue}</td>
                      <td className="py-2.5">
                        <TrendBadge trend={row.trend} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title="Rating trend" subtitle="Average rating per month by hotel.">
              {ratingTrend.length > 1 ? (
                <RatingTrendChart
                  data={ratingTrend}
                  series={trendHotelIds.map((id) => hotelName(id))}
                />
              ) : (
                <EmptyState
                  title="Not enough history"
                  message="Widen the hotel or source filters to see a rating trend."
                  icon="📈"
                />
              )}
            </SectionCard>
            <SectionCard
              title="Sentiment trend"
              subtitle="Positive, neutral/mixed and negative reviews over time."
            >
              {sentTrend.length > 1 ? (
                <SentimentTrendChart data={sentTrend} />
              ) : (
                <EmptyState
                  title="Not enough history"
                  message="Widen the filters to see the sentiment trend."
                  icon="📊"
                />
              )}
            </SectionCard>
          </div>

          {/* Tasks + recent negatives */}
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Top improvement tasks"
              subtitle="Highest-priority actions from guest feedback."
              action={
                <Link href="/dashboard/tasks" className="text-xs font-medium text-brand hover:underline">
                  View all →
                </Link>
              }
            >
              <ul className="flex flex-col divide-y divide-border">
                {topTasks.map((t, i) => (
                  <li key={t.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="w-5 text-sm font-semibold text-faint tabular-nums">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{t.title}</p>
                      <p className="text-xs text-muted">
                        {hotelName(t.hotelId)} · {t.department}
                      </p>
                    </div>
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard
              title="Recent negative reviews"
              subtitle="Latest reviews that may need a response."
              action={
                <Link
                  href="/dashboard/reviews?sentiment=negative"
                  className="text-xs font-medium text-brand hover:underline"
                >
                  Open explorer →
                </Link>
              }
            >
              {recentNegative.length === 0 ? (
                <EmptyState
                  title="No recent negatives 🎉"
                  message="No negative reviews in the selected window. Nicely done."
                  icon="✅"
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {recentNegative.map((r) => (
                    <li key={r.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <RatingStars rating={r.rating} showValue={false} />
                        <span className="text-xs text-faint">{relativeDate(r.reviewDate)}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">
                        {r.language === "en" ? r.text : r.translatedText ?? r.text}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <Badge tone="brand">{hotelName(r.hotelId)}</Badge>
                        {!r.managerResponse && <Badge tone="warning">Needs response</Badge>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>
        </>
      )}
    </>
  );
}
