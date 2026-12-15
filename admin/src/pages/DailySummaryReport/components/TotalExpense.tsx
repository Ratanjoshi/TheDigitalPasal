import { CurrencySign } from "@/constants";
import { EXPENSE_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { Receipt, CreditCard, DollarSign } from "lucide-react";
import { ReportEmptyState, ReportSection } from "./ReportSection";

interface TotalExpenseProps {
  dateParams?: string;
}

const TotalExpense = ({ dateParams = "" }: TotalExpenseProps) => {
  const { data: expenseData, isFetching } = useGetApiQuery({
    url: `${EXPENSE_URL}expense-today${dateParams ? `?${dateParams}` : ""}`,
  });

  const categories = expenseData?.data?.categories || [];
  const totalExpense = expenseData?.data?.totalExpense ?? 0;

  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName?.toLowerCase() || "";
    if (name.includes("utilit")) {
      return <DollarSign className="h-4 w-4" />;
    }
    if (name.includes("rent") || name.includes("maintenance")) {
      return <Receipt className="h-4 w-4" />;
    }
    if (name.includes("suppl") || name.includes("equip")) {
      return <CreditCard className="h-4 w-4" />;
    }
    return <Receipt className="h-4 w-4" />;
  };

  return (
    <ReportSection
      title="Total Expense"
      subtitle="Paid expenses for this day (same rules as Ledger)"
      total={`${CurrencySign}${totalExpense.toLocaleString()}`}
      isLoading={isFetching}
    >
      {categories.length > 0 ? (
        <div className="space-y-2">
          {categories.map((category: any, index: number) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-red-50/50 px-4 py-3 transition hover:bg-red-50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600">
                  {getCategoryIcon(category.categoryName)}
                </span>
                <span className="font-medium text-gray-800">
                  {category.categoryName}
                </span>
              </div>
              <span className="font-semibold tabular-nums text-red-700">
                {CurrencySign}
                {category.totalExpense.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <ReportEmptyState
          icon={Receipt}
          message="No expense data for this day"
        />
      )}
    </ReportSection>
  );
};

export default TotalExpense;
