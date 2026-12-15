import { CurrencySign } from "@/constants";
import { LEDGER_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { ArrowDownLeft, ArrowUpRight, Scale } from "lucide-react";
import { ReportSection } from "./ReportSection";

interface LedgerDaySummaryProps {
  /** Same day as Daily Report, as YYYY-MM-DD */
  date: string;
}

/**
 * Shows ledger money in / out / net for the selected day so Daily Report
 * can be reconciled against Cash & Banks → Ledger.
 */
const LedgerDaySummary = ({ date }: LedgerDaySummaryProps) => {
  const { data, isFetching } = useGetApiQuery(
    {
      url: `${LEDGER_URL}list?startDate=${date}&endDate=${date}&page=1&limit=1`,
    },
    { skip: !date },
  );

  const summary = data?.data?.summary;
  const moneyIn = Number(summary?.moneyIn || 0);
  const moneyOut = Number(summary?.moneyOut || 0);
  const net = Number(summary?.net || 0);

  const cards = [
    {
      label: "Money In",
      value: moneyIn,
      Icon: ArrowDownLeft,
      accent: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-100",
    },
    {
      label: "Money Out",
      value: moneyOut,
      Icon: ArrowUpRight,
      accent: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-100",
    },
    {
      label: "Net",
      value: net,
      Icon: Scale,
      accent: net >= 0 ? "text-blue-700" : "text-amber-700",
      bg: net >= 0 ? "bg-blue-50" : "bg-amber-50",
      border: net >= 0 ? "border-blue-100" : "border-amber-100",
    },
  ];

  return (
    <ReportSection
      title="Ledger Cash Movement"
      subtitle="Same day as Cash & Banks → Ledger (includes deposits, withdrawals, and transfers)"
      total={`${CurrencySign}${net.toLocaleString()}`}
      isLoading={isFetching}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map(({ label, value, Icon, accent, bg, border }) => (
          <div
            key={label}
            className={`rounded-lg border ${border} ${bg} px-4 py-3`}
          >
            <div className="mb-2 flex items-center gap-2">
              <Icon className={`h-4 w-4 ${accent}`} />
              <p className={`text-xs font-medium uppercase tracking-wide ${accent}`}>
                {label}
              </p>
            </div>
            <p className={`text-lg font-semibold tabular-nums ${accent}`}>
              {CurrencySign}
              {value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-500">
        Revenue − paid expenses − paid purchases should match ledger net when
        there are no deposits, withdrawals, or transfers that day.
      </p>
    </ReportSection>
  );
};

export default LedgerDaySummary;
