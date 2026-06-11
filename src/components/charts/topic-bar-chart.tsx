"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TopicSummary } from "@/lib/types";
import { CHART_COLORS, chartAxisProps } from "./chart-theme";

const SENTIMENT_FILL: Record<string, string> = {
  positive: CHART_COLORS.positive,
  negative: CHART_COLORS.negative,
  mixed: CHART_COLORS.warning,
  neutral: CHART_COLORS.neutral,
};

/** Horizontal topic-frequency bars, coloured by the topic's dominant sentiment. */
export function TopicBarChart({ data }: { data: TopicSummary[] }) {
  const rows = data.map((t) => ({
    label: t.label,
    mentions: t.mentions,
    fill: SENTIMENT_FILL[t.dominantSentiment] ?? CHART_COLORS.neutral,
  }));
  const height = Math.max(220, rows.length * 34);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={rows}
        layout="vertical"
        margin={{ top: 4, right: 28, left: 8, bottom: 4 }}
        barCategoryGap={8}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          width={120}
          {...chartAxisProps}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(0,0,0,0.03)" }}
          contentStyle={{
            borderRadius: 10,
            border: `1px solid ${CHART_COLORS.grid}`,
            fontSize: 12,
          }}
        />
        <Bar dataKey="mentions" radius={[0, 6, 6, 0]} maxBarSize={22}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.fill} />
          ))}
          <LabelList
            dataKey="mentions"
            position="right"
            style={{ fill: CHART_COLORS.axis, fontSize: 11 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
