import React, { useMemo, useSyncExternalStore } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import chroma from "chroma-js";
import {
  chartTooltipContentStyle,
  formatAxisValue,
  getChartMargin,
  getChartTooltipTrigger,
  getYAxisLabelConfig,
  getYAxisWidth,
  truncateChartLabel,
} from "./chartUtils";
import { VerticalAlignmentType } from "recharts/types/component/DefaultLegendContent";
import {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";

const DEFAULT_COLOR_SCALE = ["#0088FE", "#FF8042"];

interface ChartData {
  name: string;
  [key: string]: unknown;
}

interface BarChartProps {
  data: ChartData[];
  dataKeys: string[];
  width?: number;
  height?: number;
  barSize?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  legendPosition?: VerticalAlignmentType;
  showTooltip?: boolean;
  tooltipFormatter?: (payload: { name: NameType; value: ValueType }) => string;
  colorScale?: string[];
  nameKey?: keyof ChartData;
  xAxisLabel?: string;
  yAxisLabel?: string;
  responsive?: boolean;
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  /** Angle X-axis ticks for long category labels (default: auto) */
  xAxisAngle?: number | "auto";
}

const generateColors = (
  count: number,
  colorScale: string[] = DEFAULT_COLOR_SCALE,
): string[] => {
  const colors = chroma.scale(colorScale).mode("lch").colors(count);
  return colors.map((color) => {
    const contrast = chroma.contrast(color, "#fff");
    if (contrast < 4.5) {
      return chroma(color).luminance(0.5).hex();
    }
    return color;
  });
};

const BarChartComponent: React.FC<BarChartProps> = ({
  data,
  dataKeys,
  width = 400,
  height = 300,
  barSize,
  showGrid = true,
  showLegend = true,
  legendPosition = "bottom",
  showTooltip = true,
  tooltipFormatter,
  colorScale = DEFAULT_COLOR_SCALE,
  nameKey = "name",
  xAxisLabel,
  yAxisLabel,
  responsive = true,
  margin,
  xAxisAngle = "auto",
}) => {
  const tooltipTrigger = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(hover: none), (pointer: coarse)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    getChartTooltipTrigger,
    () => "hover" as const,
  );

  const colors = useMemo(
    () => generateColors(dataKeys.length, colorScale),
    [dataKeys.length, colorScale],
  );

  const labelStats = useMemo(() => {
    const labels = data.map((item) => String(item[nameKey] ?? ""));
    const maxLen = labels.reduce((max, label) => Math.max(max, label.length), 0);
    const shouldAngle =
      xAxisAngle === "auto"
        ? data.length > 4 || maxLen > 10
        : Boolean(xAxisAngle);
    const angle =
      xAxisAngle === "auto" ? (shouldAngle ? -35 : 0) : Number(xAxisAngle);
    return { maxLen, shouldAngle, angle };
  }, [data, nameKey, xAxisAngle]);

  const resolvedBarSize = useMemo(() => {
    if (typeof barSize === "number") return barSize;
    if (data.length >= 10) return 18;
    if (data.length >= 6) return 22;
    return 28;
  }, [barSize, data.length]);

  const chartMargin = getChartMargin({
    xAxisLabel,
    yAxisLabel,
    angledXAxis: labelStats.shouldAngle,
    margin,
  });

  const chartHeight = labelStats.shouldAngle
    ? Math.max(height, 320)
    : height;

  const ChartContainer = responsive ? ResponsiveContainer : React.Fragment;
  const containerProps = responsive
    ? { width: "100%", height: chartHeight }
    : {};

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-gray-500">
        No data available
      </div>
    );
  }
  const isValidData = data.every((item) =>
    dataKeys.every((key) => typeof item[key] === "number" && item[key] >= 0),
  );
  if (!isValidData) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-gray-500">
        Invalid data format
      </div>
    );
  }

  const tickMaxChars = data.length > 8 ? 8 : data.length > 5 ? 10 : 14;

  return (
    <div className="w-full min-w-0 overflow-visible">
      <ChartContainer
        id="dashboard-bar-chart"
        className="recharts-responsive-container !min-w-0"
        {...containerProps}
      >
        <BarChart
          width={responsive ? undefined : width}
          height={chartHeight}
          data={data}
          margin={chartMargin}
          role="img"
          barGap={4}
          barCategoryGap={data.length > 8 ? "12%" : "18%"}
          aria-label="Bar chart displaying eCommerce analytics"
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="0"
              opacity={0.35}
              vertical={false}
            />
          )}
          <XAxis
            dataKey={nameKey as string}
            interval={0}
            angle={labelStats.angle}
            textAnchor={labelStats.shouldAngle ? "end" : "middle"}
            height={labelStats.shouldAngle ? 72 : 36}
            tick={{ fontSize: 10, fill: "#6b7280" }}
            tickMargin={labelStats.shouldAngle ? 8 : 6}
            minTickGap={4}
            tickFormatter={(value: string) =>
              truncateChartLabel(String(value ?? ""), tickMaxChars)
            }
            label={
              xAxisLabel
                ? {
                    value: xAxisLabel,
                    position: "insideBottom",
                    offset: labelStats.shouldAngle ? -2 : -4,
                    style: { fontSize: 11, fill: "#6b7280" },
                  }
                : undefined
            }
          />
          <YAxis
            width={getYAxisWidth(yAxisLabel)}
            tick={{ fontSize: 10, fill: "#6b7280" }}
            tickFormatter={formatAxisValue}
            label={getYAxisLabelConfig(yAxisLabel)}
            interval="preserveStartEnd"
            allowDecimals={false}
          />
          {showTooltip && (
            <Tooltip
              trigger={tooltipTrigger}
              allowEscapeViewBox={{ x: true, y: true }}
              cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
              contentStyle={chartTooltipContentStyle}
              separator={dataKeys.length === 1 ? "" : ": "}
              labelFormatter={(label, payload) => {
                if (dataKeys.length !== 1) return String(label);
                const value = payload?.[0]?.value;
                const formatted = tooltipFormatter
                  ? tooltipFormatter({ name: label, value })
                  : formatAxisValue(Number(value));
                return `${String(label)}: ${formatted}`;
              }}
              formatter={
                dataKeys.length === 1
                  ? () => [null, null]
                  : tooltipFormatter
                    ? (value, name) => [
                        tooltipFormatter({ value, name }),
                        String(name),
                      ]
                    : (value) => [
                        formatAxisValue(Number(value)),
                        "Amount",
                      ]
              }
            />
          )}
          {showLegend && (
            <Legend
              verticalAlign={legendPosition}
              align={
                legendPosition === "bottom" || legendPosition === "top"
                  ? "center"
                  : "left"
              }
            />
          )}
          {dataKeys.map((key, index) => (
            <Bar
              key={`bar-${key}`}
              dataKey={key}
              fill={colors[index]}
              barSize={resolvedBarSize}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </div>
  );
};

export default BarChartComponent;
