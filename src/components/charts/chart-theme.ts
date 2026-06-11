/** Hex values mirroring the CSS theme tokens, for use inside Recharts SVG. */
export const CHART_COLORS = {
  positive: "#15924b",
  neutral: "#94a3b8",
  negative: "#d8453c",
  warning: "#c47d12",
  brand: "#0f7268",
  grid: "#e7e3dc",
  axis: "#8a93a1",
  series: ["#0f7268", "#c47d12", "#2563eb", "#9333ea", "#d8453c", "#0891b2"],
};

export const chartAxisProps = {
  stroke: CHART_COLORS.axis,
  fontSize: 12,
  tickLine: false,
} as const;
