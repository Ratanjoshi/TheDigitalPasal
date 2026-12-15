import { buildQueryString } from "@/utils/generalHelper";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { CurrencySign } from "@/constants";
import {
  PiggyBank,
  Wallet,
  Landmark,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import {
  ACCOUNT_URL,
  EXPENSE_URL,
  PURCHASE_URL,
  REVENUE_URL,
  TRANSACTION_URL,
} from "@/constants/apiUrlConstants";
import { checkAccess } from "@/utils/accessHelper";
import { useGetSettingQuery } from "@/redux/services/settings";
import SummaryCard from "@/components/SummaryCard";
import FiscalYearSummary from "./FiscalYearSummary";

function OverviewCards({ compact = false }: { compact?: boolean }) {
  const revenueAccessList = checkAccess("Revenue");
  const purchaseAccessList = checkAccess("Purchase");
  const expenseAccessList = checkAccess("Expense");
  const transactionAccessList = checkAccess("Transaction");

  const { data: totalRevenueData } = useGetApiQuery(
    { url: `${REVENUE_URL}total-revenue` },
    { skip: !revenueAccessList.includes("view-total") },
  );
  const { data: totalPurchaseData } = useGetApiQuery(
    { url: `${PURCHASE_URL}total-purchase` },
    { skip: !purchaseAccessList.includes("view-total") },
  );
  const { data: totalExpenseData } = useGetApiQuery(
    { url: `${EXPENSE_URL}total-expense` },
    { skip: !expenseAccessList.includes("view-total") },
  );
  const { data: totalTransactionData } = useGetApiQuery(
    { url: `${TRANSACTION_URL}total` },
    {
      skip:
        !transactionAccessList.includes("view-total") &&
        !transactionAccessList.includes("view"),
    },
  );
  const { data: settings } = useGetSettingQuery("");

  const { isLoading } = useGetApiQuery({
    url: buildQueryString("account/list", { page: 1, limit: 1000 }),
  });
  const { data: totalAndBalancesData } = useGetApiQuery(
    { url: `${ACCOUNT_URL}total-and-balances` },
    { refetchOnMountOrArgChange: true, refetchOnFocus: true },
  );

  if (isLoading) {
    return (
      <div className={`${compact ? "mt-4" : ""} space-y-4`}>
        <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:gap-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-gray-200 bg-white animate-pulse sm:h-28"
            />
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-gray-200 bg-white animate-pulse" />
      </div>
    );
  }

  const revenue = totalRevenueData?.data?.total ?? 0;
  const purchase = totalPurchaseData?.data?.total ?? 0;
  const expense = totalExpenseData?.data?.total ?? 0;
  const profit = revenue - (purchase + expense);
  const openingBalance = Number(settings?.data?.openingBalance || 0);
  const totalCollected = profit + openingBalance;
  const accountBalances = totalAndBalancesData?.data?.accounts ?? [];
  const totalCollectionBalance =
    accountBalances.length > 0
      ? accountBalances.reduce(
          (sum, account) => sum + Number(account?.currentBalance ?? 0),
          0,
        )
      : Number(totalAndBalancesData?.data?.totalBalance || 0);

  const primaryStats = [
    totalRevenueData && {
      title: "Total Revenue",
      value: `${CurrencySign}${revenue.toLocaleString()}`,
      Icon: TrendingUp,
      accent: "primary" as const,
    },
    totalRevenueData &&
      totalPurchaseData &&
      totalExpenseData && {
        title: "Net Profit",
        value: `${CurrencySign}${profit.toLocaleString()}`,
        Icon: PiggyBank,
        accent: "emerald" as const,
      },
    totalPurchaseData && {
      title: "Total Purchase",
      value: `${CurrencySign}${purchase.toLocaleString()}`,
      Icon: ShoppingCart,
      accent: "slate" as const,
    },
    totalExpenseData && {
      title: "Total Expense",
      value: `${CurrencySign}${expense.toLocaleString()}`,
      Icon: IndianRupee,
      accent: "rose" as const,
    },
  ].filter(Boolean);

  const secondaryStats = [
    totalTransactionData && {
      title: "Total Withdrawn",
      value: `${CurrencySign}${totalTransactionData?.data?.totalWithdraw?.toLocaleString()}`,
      Icon: ArrowDownLeft,
      accent: "orange" as const,
    },
    totalTransactionData && {
      title: "Total Deposits",
      value: `${CurrencySign}${totalTransactionData?.data?.totalDeposit?.toLocaleString()}`,
      Icon: ArrowUpRight,
      accent: "teal" as const,
    },
    totalRevenueData &&
      totalPurchaseData &&
      totalExpenseData &&
      totalTransactionData?.success && {
        title: "Remaining Balance",
        value: `${CurrencySign}${(profit + totalTransactionData?.data?.totalDeposit - (totalTransactionData?.data?.totalWithdraw || 0)).toLocaleString()}`,
        Icon: Wallet,
        accent: "violet" as const,
      },
    totalAndBalancesData?.success && {
      title: "Total Collection",
      value: `${CurrencySign}${totalCollectionBalance.toLocaleString()}`,
      Icon: Landmark,
      accent: "amber" as const,
    },
  ].filter(Boolean);

  const statCardClass =
    "bg-white/80 border-gray-100/90 shadow-none hover:shadow-sm hover:border-gray-200";

  return (
    <div className={`${compact ? "mt-4" : ""} space-y-4 sm:space-y-5`}>
      {primaryStats.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:gap-3 xl:grid-cols-4">
          {primaryStats.map((stat) => (
            <SummaryCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              Icon={stat.Icon}
              variant="soft"
              accent={stat.accent}
              compact
              className={compact ? undefined : statCardClass}
            />
          ))}
        </div>
      )}

      {secondaryStats.length > 0 && (
        <div>
          {!compact && (
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400 sm:mb-3 sm:text-xs sm:tracking-wider">
              Cash flow
            </p>
          )}
          <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:gap-3 xl:grid-cols-4">
            {secondaryStats.map((stat) => (
              <SummaryCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                Icon={stat.Icon}
                variant="soft"
                accent={stat.accent}
                compact
                className={compact ? undefined : statCardClass}
              />
            ))}
          </div>
        </div>
      )}

      {!compact && (totalRevenueData || totalPurchaseData || totalExpenseData) && (
        <FiscalYearSummary
          totalRevenue={revenue}
          totalPurchase={purchase}
          totalExpense={expense}
          openingBalance={openingBalance}
          totalCollected={totalCollected}
        />
      )}
    </div>
  );
}

export default OverviewCards;
