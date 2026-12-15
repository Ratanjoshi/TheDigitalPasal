import { useMemo, useState } from "react";
import { CurrencySign } from "@/constants";
import { useBrandColor } from "@/hooks/useBrandColor";
import { formatNepaliNumber } from "../chartUtils";
import PieChartComponent from "../PieChartComponent";
import BarChartComponent from "../BarChartComponent";
import LineChartComponent from "../LineChartComponent";
import AnimatedTabBar from "./AnimatedTabBar";

const chartTabs = [
  { label: "Pie", value: "pie" },
  { label: "Bar", value: "bar" },
  { label: "Line", value: "line" },
] as const;

type ChartType = (typeof chartTabs)[number]["value"];

const CHART_COLORS = ["#94a3b8", "#f87171"] as const;

type FiscalYearSummaryProps = {
  totalRevenue: number;
  totalPurchase: number;
  totalExpense: number;
  openingBalance: number;
  totalCollected: number;
};

export default function FiscalYearSummary({
  totalRevenue,
  totalPurchase,
  totalExpense,
  openingBalance,
  totalCollected,
}: FiscalYearSummaryProps) {
  const brandColor = useBrandColor();
  const [chartType, setChartType] = useState<ChartType>("pie");

  const profit = totalRevenue - (totalPurchase + totalExpense);
  const colors = useMemo(
    () => [brandColor, CHART_COLORS[0], CHART_COLORS[1]],
    [brandColor],
  );

  const pieData = useMemo(
    () =>
      [
        { name: "Profit", value: Math.max(profit, 0) },
        { name: "Purchases", value: totalPurchase },
        { name: "Expense", value: totalExpense },
      ].filter((d) => d.value > 0),
    [profit, totalPurchase, totalExpense],
  );

  const categoryData = useMemo(
    () => [
      { name: "Profit", amount: Math.max(profit, 0) },
      { name: "Purchases", amount: totalPurchase },
      { name: "Expense", amount: totalExpense },
    ],
    [profit, totalPurchase, totalExpense],
  );

  const hasChartData =
    pieData.length > 0 ||
    profit !== 0 ||
    totalPurchase !== 0 ||
    totalExpense !== 0;

  const profitMargin =
    totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : "0";

  const currencyTooltip = (payload: { name: string; value: number }) =>
    `${CurrencySign}${formatNepaliNumber(Number(payload.value))}`;

  return (
    <div className="rounded-xl bg-gray-50 border border-gray-100">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-gray-100/80">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Fiscal year breakdown
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Revenue split across profit, purchases, and expenses
          </p>
        </div>

        <AnimatedTabBar
          tabs={chartTabs}
          value={chartType}
          onChange={(v) => setChartType(v as ChartType)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 lg:divide-x divide-gray-100/80">
        <div className="p-5 lg:col-span-2 min-h-[300px] overflow-visible">
          {hasChartData ? (
            <div
              key={chartType}
              className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300"
            >
              {chartType === "pie" && (
                <PieChartComponent
                  data={
                    pieData.length
                      ? pieData
                      : [{ name: "No data", value: 1 }]
                  }
                  responsive
                  height={280}
                  showLegend
                  legendPosition="bottom"
                  colors={colors}
                  tooltipFormatter={currencyTooltip}
                />
              )}

              {chartType === "bar" && (
                <BarChartComponent
                  data={categoryData}
                  dataKeys={["amount"]}
                  height={280}
                  xAxisLabel="Category"
                  yAxisLabel="Amount"
                  showLegend={false}
                  colorScale={[brandColor]}
                  tooltipFormatter={currencyTooltip}
                />
              )}

              {chartType === "line" && (
                <LineChartComponent
                  data={categoryData}
                  dataKeys={["amount"]}
                  height={280}
                  xAxisLabel="Category"
                  yAxisLabel="Amount"
                  showLegend={false}
                  colorScale={[brandColor]}
                  tooltipFormatter={currencyTooltip}
                  dotSize={6}
                />
              )}
            </div>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
              No financial data yet
            </div>
          )}
        </div>

        <div className="p-5 flex flex-col gap-4 bg-white/60">
          <div>
            <p className="text-sm font-medium text-gray-500">Total collected</p>
            <p className="text-2xl font-bold text-primaryColor mt-1">
              {CurrencySign}
              {totalCollected.toLocaleString()}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white border border-gray-200 p-3">
              <p className="text-xs text-gray-500">Profit margin</p>
              <p className="text-lg font-semibold text-emerald-600 mt-1">
                {profitMargin}%
              </p>
            </div>
            <div className="rounded-lg bg-white border border-gray-200 p-3">
              <p className="text-xs text-gray-500">Opening balance</p>
              <p className="text-lg font-semibold text-gray-900 mt-1">
                {CurrencySign}
                {openingBalance.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="rounded-lg bg-white border border-gray-200 p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Revenue</span>
              <span className="font-medium text-gray-900">
                {CurrencySign}
                {totalRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Purchases</span>
              <span className="font-medium text-gray-900">
                {CurrencySign}
                {totalPurchase.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Expenses</span>
              <span className="font-medium text-gray-900">
                {CurrencySign}
                {totalExpense.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
