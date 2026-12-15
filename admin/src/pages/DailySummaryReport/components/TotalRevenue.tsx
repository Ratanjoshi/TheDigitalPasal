import { CurrencySign } from "@/constants";
import { REVENUE_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { Wallet, Building2, CreditCard } from "lucide-react";
import { ReportEmptyState, ReportSection } from "./ReportSection";

interface TotalRevenueProps {
  dateParams?: string;
}

const accountTypes = [
  {
    key: "cash",
    label: "Cash",
    Icon: Wallet,
    accent: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-100",
  },
  {
    key: "bank",
    label: "Bank",
    Icon: Building2,
    accent: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-100",
  },
  {
    key: "wallet",
    label: "Wallet",
    Icon: CreditCard,
    accent: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-100",
  },
];

const TotalRevenue = ({ dateParams = "" }: TotalRevenueProps) => {
  const { data: revenueByAccountData, isFetching } = useGetApiQuery({
    url: `${REVENUE_URL}revenue-today${dateParams ? `?${dateParams}` : ""}`,
  });

  const revenues = revenueByAccountData?.data?.revenues || [];
  const totalRevenue = revenueByAccountData?.data?.totalRevenue ?? 0;

  const groupByAccountType = () => {
    const groups: Record<string, any[]> = {
      cash: [],
      bank: [],
      wallet: [],
    };

    revenues.forEach((revenue: any) => {
      const type = revenue.accountType?.toLowerCase() || "unknown";
      if (groups[type]) {
        groups[type].push(revenue);
      }
    });

    return groups;
  };

  const groupedAccounts = groupByAccountType();

  const getTotalByType = (type: string) => {
    return groupedAccounts[type].reduce(
      (sum: number, r: any) => sum + r.totalRevenue,
      0,
    );
  };

  return (
    <ReportSection
      title="Total Revenue"
      subtitle="Breakdown by payment account type"
      total={`${CurrencySign}${totalRevenue.toLocaleString()}`}
      isLoading={isFetching}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {accountTypes.map(({ key, label, Icon, accent, bg, border }) => (
          <div
            key={key}
            className={`overflow-hidden rounded-xl border ${border} ${bg}`}
          >
            <div className="border-b border-white/60 px-4 py-3">
              <div className={`flex items-center gap-2 ${accent}`}>
                <Icon className="h-5 w-5" />
                <span className="font-semibold">{label}</span>
              </div>
              <p className={`mt-1 text-sm font-medium tabular-nums ${accent}`}>
                {CurrencySign}
                {getTotalByType(key).toLocaleString()}
              </p>
            </div>

            <div className="bg-white/70 p-3">
              {groupedAccounts[key].length > 0 ? (
                <div className="space-y-1.5">
                  {groupedAccounts[key].map((revenue: any) => (
                    <div
                      key={revenue.accountId}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm shadow-sm"
                    >
                      <span className="truncate text-gray-700">
                        {revenue.accountName}
                      </span>
                      <span className="ml-2 shrink-0 font-semibold tabular-nums text-green-700">
                        {CurrencySign}
                        {revenue.totalRevenue.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <ReportEmptyState icon={Icon} message="No accounts" />
              )}
            </div>
          </div>
        ))}
      </div>
    </ReportSection>
  );
};

export default TotalRevenue;
