import type { ReactNode } from "react";
import type { Priority, Sentiment, TaskStatus, Urgency } from "@/lib/types";
import {
  PRIORITY_LABELS,
  SENTIMENT_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/lib/format";

type Tone =
  | "positive"
  | "neutral"
  | "negative"
  | "mixed"
  | "warning"
  | "critical"
  | "info"
  | "brand";

const TONE_CLASS: Record<Tone, string> = {
  positive: "bg-positive-soft text-positive",
  neutral: "bg-neutral-soft text-neutral",
  mixed: "bg-warning-soft text-warning",
  negative: "bg-negative-soft text-negative",
  warning: "bg-warning-soft text-warning",
  critical: "bg-critical-soft text-critical",
  info: "bg-info-soft text-info",
  brand: "bg-brand-soft text-brand-strong",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASS[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const SENTIMENT_TONE: Record<Sentiment, Tone> = {
  positive: "positive",
  neutral: "neutral",
  negative: "negative",
  mixed: "mixed",
};

export function SentimentBadge({ sentiment }: { sentiment: Sentiment }) {
  return <Badge tone={SENTIMENT_TONE[sentiment]}>{SENTIMENT_LABELS[sentiment]}</Badge>;
}

const PRIORITY_TONE: Record<Priority, Tone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  critical: "critical",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge tone={PRIORITY_TONE[priority]}>{PRIORITY_LABELS[priority]}</Badge>;
}

const URGENCY_TONE: Record<Urgency, Tone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  critical: "critical",
};

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return <Badge tone={URGENCY_TONE[urgency]}>{URGENCY_LABELS[urgency]}</Badge>;
}

const STATUS_TONE: Record<TaskStatus, Tone> = {
  new: "brand",
  in_review: "info",
  planned: "neutral",
  in_progress: "info",
  completed: "positive",
  ignored: "neutral",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function TrendBadge({
  trend,
}: {
  trend: "Improving" | "Stable" | "Declining";
}) {
  const tone: Tone =
    trend === "Improving" ? "positive" : trend === "Declining" ? "negative" : "neutral";
  const arrow = trend === "Improving" ? "↑" : trend === "Declining" ? "↓" : "→";
  return (
    <Badge tone={tone}>
      <span aria-hidden>{arrow}</span>
      {trend}
    </Badge>
  );
}
