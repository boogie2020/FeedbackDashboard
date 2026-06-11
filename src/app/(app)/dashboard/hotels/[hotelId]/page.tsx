import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/ui/kpi-card";
import { SectionCard } from "@/components/ui/section-card";
import { Badge, PriorityBadge, SentimentBadge, StatusBadge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { EmptyState } from "@/components/ui/states";
import { SentimentDonut } from "@/components/charts/sentiment-donut";
import { RatingTrendChart } from "@/components/charts/rating-trend-chart";
import {
  averageRating,
  criticalCount,
  negativePct,
  positivePct,
  ratingTrendByHotel,
  responseRate,
  sentimentSummary,
  topicSummaries,
} from "@/lib/analytics";
import { REVIEWS } from "@/lib/reviews";
import { IMPROVEMENT_TASKS } from "@/lib/tasks";
import { HOTEL_BY_ID, HOTELS, REVIEW_SOURCES } from "@/lib/hotels";
import { formatPct, relativeDate } from "@/lib/format";
import type { HotelId } from "@/lib/types";

export function generateStaticParams() {
  return HOTELS.map((h) => ({ hotelId: h.id }));
}

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ hotelId: string }>;
}) {
  const { hotelId } = await params;
  const hotel = HOTEL_BY_ID[hotelId as HotelId];
  if (!hotel) notFound();

  const reviews = REVIEWS.filter((r) => r.hotelId === hotel.id);
  const topics = topicSummaries(reviews);
  const negativeTopics = topics
    .filter((t) => t.dominantSentiment === "negative" || t.negative > 0)
    .sort((a, b) => b.negative - a.negative)
    .slice(0, 5);
  const tasks = IMPROVEMENT_TASKS.filter((t) => t.hotelId === hotel.id);
  const sources = REVIEW_SOURCES.filter((s) => s.hotelId === hotel.id);
  const trend = ratingTrendByHotel(reviews, [hotel.id]);
  const recent = [...reviews]
    .sort((a, b) => +new Date(b.reviewDate) - +new Date(a.reviewDate))
    .slice(0, 6);

  return (
    <>
      <PageHeader
        title={hotel.name}
        description={`${hotel.entityType === "restaurant" ? "Restaurant" : "Hotel"} · ${hotel.location ?? "Chiang Mai"} · ${reviews.length} reviews from ${sources.length} source${sources.length === 1 ? "" : "s"}`}
        actions={
          <Link
            href="/dashboard"
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted shadow-sm hover:bg-surface-muted"
          >
            ← All hotels
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Average rating" value={averageRating(reviews).toFixed(2)} note="out of 5" />
        <KpiCard label="Reviews" value={reviews.length} />
        <KpiCard label="Positive" value={formatPct(positivePct(reviews))} tone="positive" />
        <KpiCard label="Negative" value={formatPct(negativePct(reviews))} tone="negative" />
        <KpiCard label="Critical issues" value={criticalCount(reviews)} tone="warning" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Sentiment mix">
          <SentimentDonut summary={sentimentSummary(reviews)} />
          <p className="mt-2 text-center text-xs text-muted">
            {formatPct(responseRate(reviews))} of reviews answered
          </p>
        </SectionCard>

        <SectionCard title="Rating trend" subtitle="Average rating per month." className="lg:col-span-2">
          {trend.length > 1 ? (
            <RatingTrendChart data={trend} series={[hotel.name]} />
          ) : (
            <EmptyState title="Not enough history" message="More reviews are needed to chart a trend." icon="📈" />
          )}
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Top issues" subtitle="Topics with the most negative mentions.">
          {negativeTopics.length === 0 ? (
            <EmptyState title="No standout issues 🎉" message="No negative topic clusters for this property." icon="✅" />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {negativeTopics.map((t) => (
                <li key={t.topic} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.label}</p>
                    <p className="text-xs text-muted">{t.department}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-negative tabular-nums">{t.negative} neg.</span>
                    <SentimentBadge sentiment={t.dominantSentiment} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Improvement tasks"
          subtitle="Open actions for this property."
          action={
            <Link href="/dashboard/tasks" className="text-xs font-medium text-brand hover:underline">
              View all →
            </Link>
          }
        >
          {tasks.length === 0 ? (
            <EmptyState title="No tasks" message="No improvement tasks for this property yet." icon="✅" />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{t.title}</p>
                    <p className="text-xs text-muted">{t.department}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Recent reviews"
        action={
          <Link
            href={`/dashboard/reviews`}
            className="text-xs font-medium text-brand hover:underline"
          >
            Open explorer →
          </Link>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          {recent.map((r) => (
            <li key={r.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <RatingStars rating={r.rating} showValue={false} />
                  <span className="text-sm font-medium text-foreground">{r.reviewerName}</span>
                </span>
                <span className="text-xs text-faint">{relativeDate(r.reviewDate)}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted">
                {r.language === "en" ? r.text : r.translatedText ?? r.text}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <SentimentBadge sentiment={r.analysis.sentiment} />
                {r.analysis.topics.slice(0, 3).map((tp) => (
                  <Badge key={tp} tone="neutral">{tp.replace(/_/g, " ")}</Badge>
                ))}
                {r.managerResponse && <Badge tone="positive">Responded</Badge>}
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}
