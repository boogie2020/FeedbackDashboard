"use client";

import { useMemo, useState } from "react";
import { PageHeader, FilterBar } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { SectionCard } from "@/components/ui/section-card";
import { Badge, SentimentBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { TopicBarChart } from "@/components/charts/topic-bar-chart";
import { MultiLineChart } from "@/components/charts/multi-line-chart";
import {
  filterReviews,
  keywordCloud,
  languageSplit,
  previousPeriodReviews,
  topicMentionTrend,
  topicSummaries,
} from "@/lib/analytics";
import { topicLabel } from "@/lib/topics";
import { formatSigned, LANGUAGE_LABELS } from "@/lib/format";
import {
  HOTEL_OPTIONS,
  RANGE_OPTIONS,
  SENTIMENT_OPTIONS,
  SOURCE_OPTIONS,
} from "@/lib/filter-options";
import type { DateRangeKey, HotelId, Language, Review, Sentiment } from "@/lib/types";

export default function TopicsPage() {
  const [hotelId, setHotelId] = useState<HotelId | "all">("all");
  const [range, setRange] = useState<DateRangeKey>("all");
  const [sentiment, setSentiment] = useState<Sentiment | "all">("all");
  const [sourceType, setSourceType] = useState<Review["sourceType"] | "all">("all");

  const filter = { hotelId, range, sentiment, sourceType };
  const reviews = useMemo(() => filterReviews(filter), [hotelId, range, sentiment, sourceType]);
  const previous = useMemo(
    () => previousPeriodReviews(filter),
    [hotelId, range, sentiment, sourceType],
  );

  const topics = useMemo(() => topicSummaries(reviews, previous), [reviews, previous]);
  const topTopics = topics.slice(0, 10);
  const trendTopics = topics.slice(0, 4).map((t) => t.topic);
  const topicTrend = useMemo(
    () => topicMentionTrend(reviews, trendTopics),
    [reviews, trendTopics],
  );
  const langs = useMemo(() => languageSplit(reviews), [reviews]);
  const keywords = useMemo(() => keywordCloud(reviews), [reviews]);
  const maxKw = keywords[0]?.count ?? 1;

  const empty = reviews.length === 0;

  return (
    <>
      <PageHeader
        title="Feedback Topics"
        description="What guests mention most often — and which themes are rising or falling."
      />

      <FilterBar>
        <Select label="Hotel" value={hotelId} options={HOTEL_OPTIONS} onChange={(v) => setHotelId(v as HotelId | "all")} />
        <Select label="Date range" value={range} options={RANGE_OPTIONS} onChange={(v) => setRange(v as DateRangeKey)} />
        <Select label="Sentiment" value={sentiment} options={SENTIMENT_OPTIONS} onChange={(v) => setSentiment(v as Sentiment | "all")} />
        <Select label="Source" value={sourceType} options={SOURCE_OPTIONS} onChange={(v) => setSourceType(v as Review["sourceType"] | "all")} />
        <div className="ml-auto self-end text-xs text-muted">{reviews.length} reviews · {topics.length} topics</div>
      </FilterBar>

      {empty ? (
        <SectionCard>
          <EmptyState />
        </SectionCard>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title="Top mentioned topics" subtitle="Ranked by number of mentions.">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted">
                      <th className="py-2 pr-3 font-medium">Topic</th>
                      <th className="py-2 pr-3 text-right font-medium">Mentions</th>
                      <th className="py-2 pr-3 font-medium">Sentiment</th>
                      <th className="py-2 text-right font-medium">vs prev.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topTopics.map((t) => (
                      <tr key={t.topic} className="border-b border-border last:border-0 hover:bg-surface-muted">
                        <td className="py-2.5 pr-3 font-medium">{t.label}</td>
                        <td className="py-2.5 pr-3 text-right tabular-nums">{t.mentions}</td>
                        <td className="py-2.5 pr-3">
                          <SentimentBadge sentiment={t.dominantSentiment} />
                        </td>
                        <td
                          className={`py-2.5 text-right tabular-nums ${
                            t.changePct > 0 ? "text-positive" : t.changePct < 0 ? "text-negative" : "text-muted"
                          }`}
                        >
                          {range === "all" ? "—" : `${formatSigned(t.changePct)}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            <SectionCard title="Topic frequency" subtitle="Bar length = mentions; colour = dominant sentiment.">
              <TopicBarChart data={topTopics} />
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title="Topic trend over time" subtitle="Mentions per month for the top topics.">
              {topicTrend.length > 1 ? (
                <MultiLineChart data={topicTrend} series={trendTopics.map((t) => topicLabel(t))} />
              ) : (
                <EmptyState title="Not enough history" message="Widen the date range to see topic trends." icon="📈" />
              )}
            </SectionCard>

            <SectionCard title="Sentiment breakdown by topic" subtitle="Positive vs neutral/mixed vs negative mentions.">
              <ul className="flex flex-col gap-3">
                {topTopics.slice(0, 8).map((t) => {
                  const total = t.positive + t.neutral + t.negative || 1;
                  return (
                    <li key={t.topic}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{t.label}</span>
                        <span className="text-muted tabular-nums">{t.mentions}</span>
                      </div>
                      <div className="flex h-2.5 overflow-hidden rounded-full bg-neutral-soft">
                        <span className="bg-positive" style={{ width: `${(t.positive / total) * 100}%` }} />
                        <span className="bg-warning" style={{ width: `${(t.neutral / total) * 100}%` }} />
                        <span className="bg-negative" style={{ width: `${(t.negative / total) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title="Language split" subtitle="Reviews by guest language (Thai / English / Chinese / other).">
              <ul className="flex flex-col gap-2.5">
                {langs
                  .sort((a, b) => b.count - a.count)
                  .map((l) => {
                    const pct = (l.count / reviews.length) * 100;
                    return (
                      <li key={l.language} className="flex items-center gap-3">
                        <span className="w-20 text-sm text-foreground">
                          {LANGUAGE_LABELS[l.language as Language] ?? l.language}
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-soft">
                          <span className="block h-full bg-brand" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-12 text-right text-sm tabular-nums text-muted">{l.count}</span>
                      </li>
                    );
                  })}
              </ul>
            </SectionCard>

            <SectionCard
              title="Common keywords"
              subtitle="Frequent words across reviews (generic words excluded; Thai supported)."
            >
              {keywords.length === 0 ? (
                <EmptyState title="No keywords yet" message="Not enough text to build a keyword cloud." icon="☁️" />
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {keywords.map((k) => {
                    const scale = 0.8 + (k.count / maxKw) * 0.9;
                    return (
                      <Badge key={k.word} tone="neutral" className="!text-foreground" >
                        <span style={{ fontSize: `${scale}rem` }} className="leading-none">
                          {k.word}
                        </span>
                        <span className="text-faint">· {k.count}</span>
                      </Badge>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </div>
        </>
      )}
    </>
  );
}
