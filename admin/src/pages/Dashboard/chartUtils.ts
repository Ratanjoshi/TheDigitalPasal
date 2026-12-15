/** Indian/Nepali number grouping (lakhs & crores), e.g. 20,05,000 */
export function formatNepaliNumber(value: number): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function formatNepaliCurrency(value: number): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0.00";
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatAxisValue(value: number): string {
  return formatNepaliNumber(value);
}

/** Shorten long category/product names for axis ticks; full name stays in tooltip. */
export function truncateChartLabel(label: string, max = 12): string {
  const text = String(label ?? "").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(1, max - 1))}…`;
}

export function getYAxisLabelConfig(label?: string) {
  if (!label) return undefined;
  return {
    value: label,
    angle: -90,
    position: "center" as const,
    dx: -48,
    style: {
      fontSize: 11,
      fill: "#6b7280",
      fontWeight: 500,
    },
  };
}

export function getYAxisWidth(yAxisLabel?: string): number {
  return yAxisLabel ? 72 : 56;
}

export function getChartMargin(options: {
  xAxisLabel?: string;
  yAxisLabel?: string;
  angledXAxis?: boolean;
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
}) {
  const { xAxisLabel, yAxisLabel, angledXAxis, margin = {} } = options;
  return {
    top: margin.top ?? 8,
    right: margin.right ?? 12,
    bottom:
      margin.bottom ??
      (angledXAxis ? 56 : xAxisLabel ? 28 : 12),
    left: margin.left ?? (yAxisLabel ? 8 : 4),
  };
}

/** Use click tooltips on touch/coarse pointers; hover elsewhere. */
export function getChartTooltipTrigger(): "hover" | "click" {
  if (typeof window === "undefined") return "hover";
  return window.matchMedia("(hover: none), (pointer: coarse)").matches
    ? "click"
    : "hover";
}

export const chartTooltipContentStyle = {
  borderRadius: 8,
  border: "1px solid #e5e7eb",
  fontSize: 12,
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
};
