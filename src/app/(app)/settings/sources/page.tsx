"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { Badge } from "@/components/ui/badge";
import { HOTELS } from "@/lib/hotels";
import { REVIEW_SOURCES } from "@/lib/hotels";
import { formatDate } from "@/lib/format";
import type { ReviewSource, ScrapeStatus, SourceType } from "@/lib/types";

const SOURCE_TYPE_LABEL: Record<SourceType, string> = {
  google_travel: "Google Travel",
  google_business: "Google Business",
  manual_import: "Manual Import",
  other: "Other",
};

function statusBadge(status: ScrapeStatus | undefined, refreshing: boolean) {
  if (refreshing) return <Badge tone="info">Refreshing…</Badge>;
  switch (status) {
    case "success":
      return <Badge tone="positive">Success</Badge>;
    case "partial":
      return <Badge tone="warning">Partial</Badge>;
    case "failed":
      return <Badge tone="critical">Failed</Badge>;
    default:
      return <Badge tone="neutral">Idle</Badge>;
  }
}

/** What the last refresh of a source actually pulled, for the results line. */
interface RefreshOutcome {
  providerLabel: string;
  fetched: number;
  added: number;
  duplicates: number;
}

export default function SourcesPage() {
  const [sources, setSources] = useState<ReviewSource[]>(REVIEW_SOURCES);
  const [refreshing, setRefreshing] = useState<Set<string>>(new Set());
  const [outcomes, setOutcomes] = useState<Record<string, RefreshOutcome>>({});

  const toggleEnabled = (id: string) =>
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    );

  const refresh = async (id: string) => {
    setRefreshing((prev) => new Set(prev).add(id));
    try {
      // Pulls via the official Google APIs when credentials are configured,
      // otherwise the endpoint falls back to mock data.
      const res = await fetch(`/api/sources/${id}/scrape`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        status?: ScrapeStatus;
        error?: string;
        providerLabel?: string;
        fetched?: number;
        added?: number;
        duplicates?: number;
        scrapedAt?: string;
      };
      setOutcomes((prev) => ({
        ...prev,
        [id]: {
          providerLabel: data.providerLabel ?? "Unknown provider",
          fetched: data.fetched ?? 0,
          added: data.added ?? 0,
          duplicates: data.duplicates ?? 0,
        },
      }));
      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                lastScrapedAt: data.scrapedAt ?? new Date().toISOString(),
                scrapeStatus: data.status ?? "failed",
                scrapeError: data.status === "failed" ? data.error : undefined,
              }
            : s,
        ),
      );
    } catch {
      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, scrapeStatus: "failed", scrapeError: "Network error during refresh." }
            : s,
        ),
      );
    } finally {
      setRefreshing((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Review Sources"
        description="Configure where guest reviews are collected from. Refresh pulls from the official Google APIs."
      />

      <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted px-4 py-3 text-sm text-muted">
        Sources with a Place ID pull through the <strong>Business Profile API</strong> (full
        history, owner replies) when OAuth credentials are configured, otherwise the{" "}
        <strong>Places API</strong> (max 5 reviews). With neither configured, Refresh returns
        mock data. See <code>docs/google-reviews-api.md</code>.
      </div>

      {HOTELS.map((hotel) => {
        const hotelSources = sources.filter((s) => s.hotelId === hotel.id);
        return (
          <SectionCard key={hotel.id} title={hotel.name} subtitle={`${hotelSources.length} configured sources`} bodyClassName="!px-0 !py-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted">
                    <th className="py-2.5 pl-5 pr-3 font-medium">Source</th>
                    <th className="py-2.5 pr-3 font-medium">Type</th>
                    <th className="py-2.5 pr-3 font-medium">Enabled</th>
                    <th className="py-2.5 pr-3 font-medium">Last scraped</th>
                    <th className="py-2.5 pr-3 font-medium">Status</th>
                    <th className="py-2.5 pr-5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {hotelSources.map((s) => {
                    const isRefreshing = refreshing.has(s.id);
                    return (
                      <tr key={s.id} className="border-b border-border last:border-0 align-top">
                        <td className="py-3 pl-5 pr-3">
                          <p className="font-medium text-foreground">
                            {s.name.split(" — ")[1] ?? s.name}
                          </p>
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block max-w-xs truncate text-xs text-brand hover:underline"
                            title={s.url}
                          >
                            {s.url}
                          </a>
                          {s.scrapeError && !isRefreshing && (
                            <p className="mt-1 text-xs text-negative">{s.scrapeError}</p>
                          )}
                          {outcomes[s.id] && !isRefreshing && !s.scrapeError && (
                            <p className="mt-1 text-xs text-muted">
                              {outcomes[s.id].providerLabel} · {outcomes[s.id].fetched} fetched,{" "}
                              {outcomes[s.id].added} new, {outcomes[s.id].duplicates} duplicate
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3 text-muted">{SOURCE_TYPE_LABEL[s.sourceType]}</td>
                        <td className="py-3 pr-3">
                          <button
                            onClick={() => toggleEnabled(s.id)}
                            className={`relative h-5 w-9 rounded-full transition-colors ${s.enabled ? "bg-brand" : "bg-border-strong"}`}
                            aria-pressed={s.enabled}
                            aria-label={`Toggle ${s.name}`}
                          >
                            <span
                              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${s.enabled ? "left-4.5" : "left-0.5"}`}
                            />
                          </button>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap text-muted">
                          {s.lastScrapedAt ? formatDate(s.lastScrapedAt) : "Never"}
                        </td>
                        <td className="py-3 pr-3">{statusBadge(s.scrapeStatus, isRefreshing)}</td>
                        <td className="py-3 pr-5 text-right">
                          <button
                            onClick={() => refresh(s.id)}
                            disabled={isRefreshing}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-brand-strong shadow-sm hover:bg-brand-soft disabled:opacity-50"
                          >
                            {isRefreshing ? "Refreshing…" : "Refresh"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        );
      })}
    </>
  );
}
