"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader, FilterBar } from "@/components/layout/page-header";
import { Select } from "@/components/ui/select";
import { SectionCard } from "@/components/ui/section-card";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { ReviewCard } from "@/components/review-card";
import { filterReviews } from "@/lib/analytics";
import {
  HOTEL_OPTIONS,
  LANGUAGE_OPTIONS,
  RATING_OPTIONS,
  SENTIMENT_OPTIONS,
  SOURCE_OPTIONS,
  TOPIC_OPTIONS,
} from "@/lib/filter-options";
import type { HotelId, Language, Review, Sentiment, Topic } from "@/lib/types";

const RESPONSE_OPTIONS = [
  { value: "all", label: "Any response" },
  { value: "yes", label: "Has response" },
  { value: "no", label: "No response" },
];

function ReviewsExplorer() {
  const params = useSearchParams();
  const [hotelId, setHotelId] = useState<HotelId | "all">("all");
  const [rating, setRating] = useState<string>("all");
  const [sentiment, setSentiment] = useState<Sentiment | "all">(
    (params.get("sentiment") as Sentiment) ?? "all",
  );
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [language, setLanguage] = useState<Language | "all">("all");
  const [sourceType, setSourceType] = useState<Review["sourceType"] | "all">("all");
  const [response, setResponse] = useState<string>("all");
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [search, setSearch] = useState("");

  const reviews = useMemo(
    () =>
      filterReviews({
        hotelId,
        rating: rating === "all" ? "all" : Number(rating),
        sentiment,
        topic,
        language,
        sourceType,
        hasResponse: response === "all" ? undefined : response === "yes",
        criticalOnly,
        search,
      }).sort((a, b) => +new Date(b.reviewDate) - +new Date(a.reviewDate)),
    [hotelId, rating, sentiment, topic, language, sourceType, response, criticalOnly, search],
  );

  return (
    <>
      <PageHeader
        title="Review Explorer"
        description="Inspect the original reviews behind the analytics."
      />

      <FilterBar>
        <Select label="Hotel" value={hotelId} options={HOTEL_OPTIONS} onChange={(v) => setHotelId(v as HotelId | "all")} />
        <Select label="Rating" value={rating} options={RATING_OPTIONS} onChange={setRating} />
        <Select label="Sentiment" value={sentiment} options={SENTIMENT_OPTIONS} onChange={(v) => setSentiment(v as Sentiment | "all")} />
        <Select label="Topic" value={topic} options={TOPIC_OPTIONS} onChange={(v) => setTopic(v as Topic | "all")} />
        <Select label="Language" value={language} options={LANGUAGE_OPTIONS} onChange={(v) => setLanguage(v as Language | "all")} />
        <Select label="Source" value={sourceType} options={SOURCE_OPTIONS} onChange={(v) => setSourceType(v as Review["sourceType"] | "all")} />
        <Select label="Response" value={response} options={RESPONSE_OPTIONS} onChange={setResponse} />
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium tracking-wide text-faint uppercase">Search</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search text or name…"
            className="h-9 w-48 rounded-lg border border-border bg-surface px-3 text-sm shadow-sm focus:border-brand focus:ring-2 focus:ring-brand-soft focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2 self-end pb-1.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={criticalOnly}
            onChange={(e) => setCriticalOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border-strong accent-[var(--brand)]"
          />
          Critical only
        </label>
        <div className="ml-auto self-end text-xs text-muted">{reviews.length} reviews</div>
      </FilterBar>

      {reviews.length === 0 ? (
        <SectionCard>
          <EmptyState />
        </SectionCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ReviewsExplorer />
    </Suspense>
  );
}
