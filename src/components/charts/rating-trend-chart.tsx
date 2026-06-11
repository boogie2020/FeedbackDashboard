"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/types";
import { CHART_COLORS, chartAxisProps } from "./chart-theme";

/** Average rating over time, one line per hotel series present in the data. */
export function RatingTrendChart({
  data,
  series,
}: {
  data: TrendPoint[];
  series: string[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
        <XAxis dataKey="label" {...chartAxisProps} />
        <YAxis domain={[3, 5]} ticks={[3, 3.5, 4, 4.5, 5]} {...chartAxisProps} />
        <Tooltip
          contentStyle={{
            borderRadius: 10,
            border: `1px solid ${CHART_COLORS.grid}`,
            fontSize: 12,
          }}
        />
        {series.map((name, i) => (
          <Line
            key={name}
            type="monotone"
            dataKey={name}
            stroke={CHART_COLORS.series[i % CHART_COLORS.series.length]}
            strokeWidth={2}
            dot={{ r: 2.5 }}
            activeDot={{ r: 4 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
