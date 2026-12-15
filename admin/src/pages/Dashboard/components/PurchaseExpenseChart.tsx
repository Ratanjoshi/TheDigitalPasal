import { useMemo } from "react";
import PieChartComponent from "../PieChartComponent";
import { EXPENSE_URL, PURCHASE_URL } from "@/constants/apiUrlConstants";
import { checkAccess } from "@/utils/accessHelper";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { useBrandColor } from "@/hooks/useBrandColor";

function ChartPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-gray-50 border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100/80">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
      </div>
      <div className="p-5 bg-white/50 min-h-[320px]">{children}</div>
    </div>
  );
}

function canViewCategorySummary(access: string[]) {
  return (
    access.includes("view-category-summary") ||
    access.includes("view-total") ||
    access.includes("view")
  );
}

function normalizePieData(raw: unknown): { name: string; value: number }[] {
  const root = raw as { data?: unknown } | unknown[] | null | undefined;
  const list = Array.isArray(root)
    ? root
    : Array.isArray((root as { data?: unknown })?.data)
      ? ((root as { data: unknown[] }).data)
      : [];

  return list
    .map((item) => {
      const row = item as Record<string, unknown> & {
        category?: { name?: string };
      };
      const name = String(
        row?.name ??
          row?.category?.name ??
          row?.["category.name"] ??
          "Uncategorized",
      ).trim();
      const value = Number(row?.value ?? row?.total ?? row?.amount ?? 0);
      return {
        name: name || "Uncategorized",
        value: Number.isFinite(value) ? value : 0,
      };
    })
    .filter((d) => d.value > 0);
}

function PurchaseExpenseSection() {
  const brandColor = useBrandColor();
  const purchaseAccess = checkAccess("Purchase");
  const expenseAccess = checkAccess("Expense");
  const canViewPurchase = canViewCategorySummary(purchaseAccess);
  const canViewExpense = canViewCategorySummary(expenseAccess);

  const { data: purchaseCategoryData, isFetching: purchaseLoading } =
    useGetApiQuery(
      { url: `${PURCHASE_URL}category-summary?status=completed` },
      { skip: !canViewPurchase },
    );

  const { data: expenseCategoryData, isFetching: expenseLoading } =
    useGetApiQuery(
      { url: `${EXPENSE_URL}category-summary` },
      { skip: !canViewExpense },
    );

  const purchasePieData = useMemo(
    () => normalizePieData(purchaseCategoryData),
    [purchaseCategoryData],
  );
  const expensePieData = useMemo(
    () => normalizePieData(expenseCategoryData),
    [expenseCategoryData],
  );

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <ChartPanel
        title="Purchases by category"
        subtitle="Completed purchase breakdown"
      >
        {!canViewPurchase ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
            You do not have access to purchase category data
          </div>
        ) : purchaseLoading && purchasePieData.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
            Loading purchase chart…
          </div>
        ) : (
          <PieChartComponent
            data={purchasePieData}
            responsive
            height={280}
            showLegend
            legendPosition="bottom"
            colorScale={[brandColor, "#64748b", "#94a3b8", "#cbd5e1"]}
          />
        )}
      </ChartPanel>
      <ChartPanel
        title="Expenses by category"
        subtitle="Operating expense breakdown"
      >
        {!canViewExpense ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
            You do not have access to expense category data
          </div>
        ) : expenseLoading && expensePieData.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
            Loading expense chart…
          </div>
        ) : (
          <PieChartComponent
            data={expensePieData}
            responsive
            height={280}
            showLegend
            legendPosition="bottom"
            colorScale={["#dc2626", "#f87171", "#fca5a5", "#fecaca"]}
          />
        )}
      </ChartPanel>
    </div>
  );
}

export default PurchaseExpenseSection;
