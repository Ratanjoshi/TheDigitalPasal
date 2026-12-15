import TotalRevenue from "./components/TotalRevenue";
import TotalPurchase from "./components/TotalPurchase";
import TotalExpense from "./components/TotalExpense";
import LedgerDaySummary from "./components/LedgerDaySummary";
import { ADToBS } from "bikram-sambat-js";
import { formatDate } from "@/utils/formatDate";
import { formatNepaliDate } from "@/utils/formatNepaliDate";
import { OpeningBalance } from "./components/OpeningBalance";
import { REVENUE_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { subDays } from "date-fns";
import { useState } from "react";
import { createPortal } from "react-dom";
import DatePicker from "react-datepicker";
import { CalendarDays } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";

const dateFilterOptions = [
  { label: "Yesterday", value: "yesterday" },
  { label: "Today", value: "today" },
  { label: "Custom", value: "custom" },
];

const PageHeader = ({
  dateRange,
  selectedDateFilter,
  handleDateFilter,
  showDatePicker,
  setShowDatePicker,
  setDateRange,
  setSelectedDateFilter,
}: any) => {
  const weekday = dateRange.startDate.toLocaleDateString("en-US", {
    weekday: "long",
  });

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 px-4 py-4 sm:px-5 sm:py-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">
              Daily Summary Report
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Cash movements for the selected day — aligned with Ledger (paid
              expenses & purchases).
            </p>
          </div>

          <div className="shrink-0">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Date
            </p>
            <div className="inline-flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
              {dateFilterOptions.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    if (item.value === "custom") {
                      setShowDatePicker(true);
                      setSelectedDateFilter("custom");
                      return;
                    }
                    handleDateFilter(item.value);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    selectedDateFilter === item.value
                      ? "bg-white text-primaryColor shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primaryColor/10">
              <CalendarDays className="h-5 w-5 text-primaryColor" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {formatDate(dateRange.startDate)}
                {dateRange.startDate.getTime() !==
                  dateRange.endDate.getTime() &&
                  ` – ${formatDate(dateRange.endDate)}`}
              </p>
              <p className="text-sm text-gray-500">{weekday}</p>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600">
            {formatNepaliDate(ADToBS(dateRange.startDate))}
          </p>
        </div>
      </div>

      {showDatePicker &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
            <div className="relative w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <h4 className="text-sm font-semibold text-gray-900">
                  Select date
                </h4>
                <button
                  type="button"
                  onClick={() => setShowDatePicker(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                  aria-label="Close date picker"
                >
                  ✕
                </button>
              </div>
              <div className="flex justify-center p-4">
                <DatePicker
                  selected={dateRange.startDate}
                  onChange={(date: Date) => {
                    setDateRange({
                      startDate: date,
                      endDate: date,
                      key: "selection",
                    });
                    setSelectedDateFilter("custom");
                    setShowDatePicker(false);
                  }}
                  inline
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export const DailySummaryReport = () => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(
    "today",
  );
  const [dateRange, setDateRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: "selection",
  });

  const handleDateFilter = (type: string) => {
    const today = new Date();
    if (type === "today") {
      setDateRange({
        startDate: today,
        endDate: today,
        key: "selection",
      });
    } else if (type === "yesterday") {
      const yesterday = subDays(today, 1);
      setDateRange({
        startDate: yesterday,
        endDate: yesterday,
        key: "selection",
      });
    }
    setSelectedDateFilter(type);
    setShowDatePicker(false);
  };

  const getDateParams = () => {
    const year = dateRange.startDate.getFullYear();
    const month = String(dateRange.startDate.getMonth() + 1).padStart(2, "0");
    const day = String(dateRange.startDate.getDate()).padStart(2, "0");
    const start = `${year}-${month}-${day}`;

    const year2 = dateRange.endDate.getFullYear();
    const month2 = String(dateRange.endDate.getMonth() + 1).padStart(2, "0");
    const day2 = String(dateRange.endDate.getDate()).padStart(2, "0");
    const end = `${year2}-${month2}-${day2}`;

    return { start, end, query: `start=${start}&end=${end}` };
  };

  const { start, query: dateParams } = getDateParams();

  const { data: revenueData } = useGetApiQuery({
    url: `${REVENUE_URL}revenue-today?${dateParams}`,
  });
  const revenues = revenueData?.data?.revenues || [];

  return (
    <div className="space-y-4">
      <PageHeader
        dateRange={dateRange}
        selectedDateFilter={selectedDateFilter}
        handleDateFilter={handleDateFilter}
        showDatePicker={showDatePicker}
        setShowDatePicker={setShowDatePicker}
        setDateRange={setDateRange}
        setSelectedDateFilter={setSelectedDateFilter}
      />

      <TotalRevenue dateParams={dateParams} />
      <OpeningBalance
        revenues={revenues}
        canEdit={selectedDateFilter === "today"}
      />
      <LedgerDaySummary date={start} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TotalPurchase dateParams={dateParams} />
        <TotalExpense dateParams={dateParams} />
      </div>
    </div>
  );
};
