"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { SentimentSummary } from "@/lib/types";
import { CHART_COLORS } from "./chart-theme";

/** Donut of the sentiment distribution with a centred total. */
export function SentimentDonut({ summary }: { summary: SentimentSummary }) {
  const data = [
    { name: "Positive", value: summary.positive, fill: CHART_COLORS.positive },
    { name: "Mixed", value: summary.mixed, fill: CHART_COLORS.warning },
    { name: "Neutral", value: summary.neutral, fill: CHART_COLORS.neutral },
    { name: "Negative", value: summary.negative, fill: CHART_COLORS.negative },
  ].filter((d) => d.value > 0);

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={88}
            paddingAngle={2}
            stroke="none"
          >
            {data.map((d, i) => (
              <Cell key={i} fill={d.fill} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: `1px solid ${CHART_COLORS.grid}`,
              fontSize: 12,
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums text-foreground">
          {summary.total}
        </span>
        <span className="text-xs text-muted">reviews</span>
      </div>
    </div>
  );
}
