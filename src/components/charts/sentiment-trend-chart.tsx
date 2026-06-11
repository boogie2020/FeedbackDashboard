"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/types";
import { CHART_COLORS, chartAxisProps } from "./chart-theme";

/** Stacked positive / neutral / negative review counts over time. */
export function SentimentTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey="label" {...chartAxisProps} />
        <YAxis allowDecimals={false} {...chartAxisProps} />
        <Tooltip
          contentStyle={{
            borderRadius: 10,
            border: `1px solid ${CHART_COLORS.grid}`,
            fontSize: 12,
          }}
        />
        <Area
          type="monotone"
          dataKey="positive"
          stackId="s"
          stroke={CHART_COLORS.positive}
          fill={CHART_COLORS.positive}
          fillOpacity={0.85}
          name="Positive"
        />
        <Area
          type="monotone"
          dataKey="neutral"
          stackId="s"
          stroke={CHART_COLORS.neutral}
          fill={CHART_COLORS.neutral}
          fillOpacity={0.7}
          name="Neutral / Mixed"
        />
        <Area
          type="monotone"
          dataKey="negative"
          stackId="s"
          stroke={CHART_COLORS.negative}
          fill={CHART_COLORS.negative}
          fillOpacity={0.8}
          name="Negative"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
