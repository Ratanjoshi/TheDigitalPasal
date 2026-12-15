import React, { useMemo, useSyncExternalStore } from "react";
import {
  LineChart,
  Line,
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
} from "./chartUtils";
import { VerticalAlignmentType } from "recharts/types/component/DefaultLegendContent";
import {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";

// Default color scale anchors for chroma-js
const DEFAULT_COLOR_SCALE = ["#0088FE", "#FF8042"];

// Interface for data shape
interface ChartData {
  name: string;
  [key: string]: unknown; // Allow additional properties
}

// Props interface
interface LineChartProps {
  data: ChartData[];
  dataKeys: string[]; // Array of keys for multiple lines (e.g., ['uv', 'pv'])
  width?: number;
  height?: number;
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
  lineType?: "monotone" | "linear" | "natural" | "step";
  dotSize?: number; // Size of active dot
}

// Utility to generate dynamic colors with WCAG contrast
const generateColors = (
  count: number,
  colorScale: string[] = DEFAULT_COLOR_SCALE,
): string[] => {
  const colors = chroma.scale(colorScale).mode("lch").colors(count);
  return colors.map((color) => {
    const contrast = chroma.contrast(color, "#fff");
    if (contrast < 4.5) {
      return chroma(color).luminance(0.5).hex(); // Adjust luminance for better contrast
    }
    return color;
  });
};

const LineChartComponent: React.FC<LineChartProps> = ({
  data,
  dataKeys,
  width = 400,
  height = 300,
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
  lineType = "monotone",
  dotSize = 4,
}) => {
  const chartMargin = getChartMargin({ xAxisLabel, yAxisLabel, margin });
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

  // Memoize colors for performance
  const colors = useMemo(
    () => generateColors(dataKeys.length, colorScale),
    [dataKeys.length, colorScale],
  );

  // Render the chart inside ResponsiveContainer if responsive is true
  const ChartContainer = responsive ? ResponsiveContainer : React.Fragment;
  const containerProps = responsive ? { width: "100%", height } : {};

  // Validate data
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }
  const isValidData = data.every((item) =>
    dataKeys.every(
      (key) =>
        item[key] == null || (typeof item[key] === "number" && item[key] >= 0),
    ),
  );
  if (!isValidData) {
    return <div>Invalid data format</div>;
  }

  return (
    <div className="w-full min-w-0 overflow-visible">
      <ChartContainer
        id="bar-chart"
        className="recharts-responsive-container"
        {...containerProps}
      >
        <LineChart
          width={responsive ? undefined : width}
          height={height}
          data={data}
          margin={chartMargin}
          role="img"
          aria-label="Line chart displaying eCommerce analytics"
        >
        {showGrid && <CartesianGrid strokeDasharray="0" opacity={0.4} />}
        <XAxis
          dataKey={nameKey}
          tick={{ fontSize: 11 }}
          padding={{ left: 12 }}
          label={
            xAxisLabel
              ? {
                  value: xAxisLabel,
                  position: "bottom",
                  offset: -4,
                  style: { fontSize: 11, fill: "#6b7280" },
                }
              : undefined
          }
        />
        <YAxis
          width={getYAxisWidth(yAxisLabel)}
          tick={{ fontSize: 11 }}
          tickFormatter={formatAxisValue}
          label={getYAxisLabelConfig(yAxisLabel)}
          interval="preserveStartEnd"
        />
        {showTooltip && (
          <Tooltip
            trigger={tooltipTrigger}
            allowEscapeViewBox={{ x: true, y: true }}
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
                  : undefined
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
          <Line
            key={`line-${key}`}
            type={lineType}
            dataKey={key}
            stroke={colors[index]}
            activeDot={{ r: dotSize }}
          />
        ))}
      </LineChart>
      </ChartContainer>
    </div>
  );
};

export default LineChartComponent;
