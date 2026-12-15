import React, { useEffect, useState } from "react";
import { format, startOfWeek, endOfWeek } from "date-fns";
import { CalendarRange, Plus, Search } from "lucide-react";
import DateRangePickerModal from "@/components/DateRangePickerModal";
import DropdownSelect from "@/components/Select/DropdownSelect";

interface OrderFilterPropsType {
  start: string;
  end: string;
  paymentStatus: string;
  status: string;
  q: string;
}

type OrderFilterProps = {
  queryStringOptions: OrderFilterPropsType;
  setQueryStringOptions: React.Dispatch<
    React.SetStateAction<OrderFilterPropsType>
  >;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onNewSale?: () => void;
};

const paymentStatusOptions = [
  { label: "All", value: "" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Partially Paid", value: "partially_paid" },
  { label: "Failed", value: "failed" },
];

export default function OrderFilter({
  queryStringOptions,
  setQueryStringOptions,
  searchTerm,
  onSearchChange,
  onNewSale,
}: OrderFilterProps) {
  const today = new Date();
  const formatDate = (date: Date) => format(date, "yyyy-MM-dd");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedQuick, setSelectedQuick] = useState<
    "all" | "today" | "week" | "custom"
  >(() => {
    const start = queryStringOptions.start;
    const end = queryStringOptions.end;
    if (!start && !end) return "today";
    if (
      start === formatDate(startOfWeek(today, { weekStartsOn: 0 })) &&
      end === formatDate(endOfWeek(today, { weekStartsOn: 0 }))
    )
      return "week";
    if (start === formatDate(today) && end === formatDate(today))
      return "today";
    return "custom";
  });

  useEffect(() => {
    if (!queryStringOptions.start && !queryStringOptions.end) {
      if (!searchTerm.trim()) {
        const todayDate = formatDate(today);
        setQueryStringOptions((prev) => ({
          ...prev,
          start: todayDate,
          end: todayDate,
        }));
        setSelectedQuick("today");
      } else {
        setSelectedQuick("all");
      }
    }
  }, []);

  useEffect(() => {
    if (searchTerm.trim()) {
      setSelectedQuick("all");
      return;
    }
    if (
      queryStringOptions.start === formatDate(today) &&
      queryStringOptions.end === formatDate(today)
    ) {
      setSelectedQuick("today");
    }
  }, [searchTerm, queryStringOptions.start, queryStringOptions.end]);

  const handleTodayClick = () => {
    const todayDate = formatDate(today);
    setQueryStringOptions({
      ...queryStringOptions,
      start: todayDate,
      end: todayDate,
    });
    setShowDatePicker(false);
    setSelectedQuick("today");
  };

  const handleThisWeekClick = () => {
    const start = startOfWeek(today, { weekStartsOn: 0 });
    const end = endOfWeek(today, { weekStartsOn: 0 });
    setQueryStringOptions({
      ...queryStringOptions,
      start: formatDate(start),
      end: formatDate(end),
    });
    setShowDatePicker(false);
    setSelectedQuick("week");
  };

  const handleAllClick = () => {
    setQueryStringOptions({
      ...queryStringOptions,
      start: "",
      end: "",
    });
    setShowDatePicker(false);
    setSelectedQuick("all");
  };

  const handlePaymentStatusChange = (nextValue: string | number) => {
    setQueryStringOptions({
      ...queryStringOptions,
      paymentStatus: String(nextValue),
    });
  };

  const handleDateRangeSelect = (ranges: any) => {
    const { startDate, endDate } = ranges.selection;
    setQueryStringOptions({
      ...queryStringOptions,
      start: startDate ? formatDate(startDate) : "",
      end: endDate ? formatDate(endDate) : "",
    });
    setSelectedQuick("custom");
  };

  const dateRange = {
    startDate: queryStringOptions.start
      ? new Date(queryStringOptions.start)
      : today,
    endDate: queryStringOptions.end ? new Date(queryStringOptions.end) : today,
    key: "selection",
  };

  const quickFilterOptions = [
    { key: "all", label: "All", active: selectedQuick === "all", onClick: handleAllClick },
    { key: "today", label: "Today", active: selectedQuick === "today", onClick: handleTodayClick },
    { key: "week", label: "This Week", active: selectedQuick === "week", onClick: handleThisWeekClick },
    {
      key: "custom",
      label: "Custom",
      active: selectedQuick === "custom",
      onClick: () => setShowDatePicker(true),
    },
  ];

  return (
    <>
      <div className="rounded-xl border border-gray-200/90 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 px-4 py-4 sm:px-5 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900">
              Sales
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Track in-store sales, payments, and order status.
            </p>
          </div>
          {onNewSale && (
            <button
              type="button"
              onClick={onNewSale}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primaryColor/90"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              New Sale
            </button>
          )}
        </div>

        <div className="space-y-4 px-4 py-4 sm:px-5 sm:pb-5">
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              strokeWidth={2}
            />
            <input
              type="search"
              placeholder="Search by sale # (e.g. SL-250623-007) or customer"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0 flex-1 space-y-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Date range
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
                  {quickFilterOptions.map(({ key, label, active, onClick }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={onClick}
                      className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-white text-primaryColor shadow-sm"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {selectedQuick === "custom" && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primaryColor/5 px-2.5 py-1.5 text-xs font-medium text-primaryColor">
                    <CalendarRange className="h-3.5 w-3.5" />
                    {queryStringOptions.start} – {queryStringOptions.end}
                  </span>
                )}
              </div>
            </div>

            <div className="w-full sm:max-w-xs xl:w-56">
              <DropdownSelect
                id="paymentStatus"
                variant="compact"
                label="Payment status"
                value={queryStringOptions.paymentStatus}
                onValueChange={handlePaymentStatusChange}
                options={paymentStatusOptions}
              />
            </div>
          </div>
        </div>
      </div>

      <DateRangePickerModal
        open={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        dateRange={dateRange}
        onChange={handleDateRangeSelect}
      />
    </>
  );
}
