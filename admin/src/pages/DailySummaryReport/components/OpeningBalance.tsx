import { useState, useEffect } from "react";
import { Banknote } from "lucide-react";

import Toast from "@/components/Toast";
import Input from "@/components/Input";
import { CurrencySign } from "@/constants";
import { ReportSection } from "./ReportSection";

const STORAGE_KEY = "openingBalance";

interface Revenue {
  accountId: number;
  accountName: string;
  accountType: string;
  totalRevenue: number;
  transactionCount: number;
}

interface OpeningBalanceProps {
  revenues?: Revenue[];
  canEdit?: boolean;
}

export const OpeningBalance: React.FC<OpeningBalanceProps> = ({
  revenues = [],
  canEdit = false,
}) => {
  const [value, setValue] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setValue(saved);
    }
  }, []);

  const handleUpdate = () => {
    localStorage.setItem(STORAGE_KEY, value);
    Toast("Opening balance updated successfully", "success");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleUpdate();
    }
  };

  const openingValue = parseFloat(value) || 0;
  const counterCashRevenue = revenues
    .filter((r: Revenue) => r.accountType === "cash")
    .reduce((sum, r) => sum + Number(r.totalRevenue || 0), 0);
  const totalCounterCash = Number(openingValue) + Number(counterCashRevenue);

  return (
    <ReportSection
      title="Counter Cash"
      subtitle="Opening balance plus cash-account revenue for this day"
      total={`${CurrencySign}${totalCounterCash.toLocaleString()}`}
    >
      {canEdit ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="opening-balance"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Opening counter cash balance
            </label>
            <Input
              id="opening-balance"
              type="text"
              placeholder="0.00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-primaryColor px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primaryColor/90"
            type="button"
            onClick={handleUpdate}
          >
            Update
          </button>
        </div>
      ) : null}

      <div
        className={`flex items-center gap-3 rounded-lg border border-green-100 bg-green-50 px-4 py-3 ${
          canEdit ? "mt-4" : ""
        }`}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
          <Banknote className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1 text-sm">
          <p className="text-green-800">
            Opening{" "}
            <span className="font-semibold tabular-nums">
              {CurrencySign}
              {openingValue.toLocaleString()}
            </span>
            {" + "}
            Cash revenue{" "}
            <span className="font-semibold tabular-nums">
              {CurrencySign}
              {counterCashRevenue.toLocaleString()}
            </span>
          </p>
        </div>
      </div>
    </ReportSection>
  );
};
