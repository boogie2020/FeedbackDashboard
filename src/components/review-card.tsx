"use client";

import { useState } from "react";
import { Badge, SentimentBadge, UrgencyBadge } from "@/components/ui/badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { hotelName, sourceName } from "@/lib/hotels";
import { formatDate, LANGUAGE_LABELS, relativeDate } from "@/lib/format";
import { topicLabel } from "@/lib/topics";
import type { Review } from "@/lib/types";

export function ReviewCard({ review }: { review: Review }) {
  const [copied, setCopied] = useState(false);
  const [showOriginal, setShowOriginal] = useState(review.language === "en");

  const copyResponse = async () => {
    if (!review.analysis.suggestedResponse) return;
    try {
      await navigator.clipboard.writeText(review.analysis.suggestedResponse);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const hasTranslation = Boolean(review.translatedText);

  return (
    <article className="rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-strong">
            {review.reviewerName.slice(0, 1).toUpperCase()}
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">{review.reviewerName}</p>
            <p className="text-xs text-muted">
              {hotelName(review.hotelId)} · {sourceName(review.sourceId).split(" — ")[1] ?? "Google"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <RatingStars rating={review.rating} />
          <p className="mt-0.5 text-xs text-faint" title={formatDate(review.reviewDate)}>
            {relativeDate(review.reviewDate)}
          </p>
        </div>
      </header>

      <div className="mt-3 space-y-1.5">
        <p className="text-sm leading-relaxed text-foreground">
          {showOriginal || !hasTranslation ? review.text : review.translatedText}
        </p>
        {hasTranslation && (
          <button
            onClick={() => setShowOriginal((v) => !v)}
            className="text-xs font-medium text-brand hover:underline"
          >
            {showOriginal
              ? "Show English translation"
              : `Show original (${LANGUAGE_LABELS[review.language]})`}
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <SentimentBadge sentiment={review.analysis.sentiment} />
        <UrgencyBadge urgency={review.analysis.urgency} />
        {/* The "Real review" badge existed to separate genuine reviews from the
            mock corpus. That corpus is gone, so the badge would now sit on every
            card and carry no information. */}
        <Badge tone="neutral">{LANGUAGE_LABELS[review.language]}</Badge>
        {review.hasImage && <Badge tone="neutral">📷 Photo</Badge>}
        {review.analysis.topics.slice(0, 4).map((t) => (
          <Badge key={t} tone="brand">
            {topicLabel(t)}
          </Badge>
        ))}
      </div>

      {review.managerResponse ? (
        <div className="mt-3 rounded-lg border border-border bg-surface-muted p-3">
          <p className="text-xs font-semibold text-positive">✓ Manager responded</p>
          <p className="mt-1 text-sm text-muted">{review.managerResponse}</p>
        </div>
      ) : (
        review.analysis.suggestedResponse && (
          <div className="mt-3 rounded-lg border border-dashed border-border-strong bg-surface-muted p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground">
                ✨ Suggested manager response
              </p>
              <button
                onClick={copyResponse}
                className="rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-brand-strong shadow-sm hover:bg-brand-soft"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <p className="mt-1.5 text-sm text-muted">{review.analysis.suggestedResponse}</p>
          </div>
        )
      )}
    </article>
  );
}
