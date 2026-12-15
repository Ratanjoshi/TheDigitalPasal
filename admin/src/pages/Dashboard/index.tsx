import { useState } from "react";
import DashboardHeader from "./components/DashboardHeader";
import AnimatedTabBar from "./components/AnimatedTabBar";
import OverviewCards from "./components/OverviewCards";
import RevenueSection from "./components/RevenueChart";
import PurchaseExpenseSection from "./components/PurchaseExpenseChart";
import CashAndBank from "./components/CashAndBank";

const tabs = [
  { label: "Overview", shortLabel: "Overview", value: "overview" },
  {
    label: "Purchase & Expense",
    shortLabel: "P&E",
    value: "purchase-expense",
  },
  { label: "Revenue", shortLabel: "Revenue", value: "revenue" },
  { label: "Cash & Banks", shortLabel: "Cash", value: "cashbanks" },
] as const;

export default function Dashboard() {
  const [selectedView, setSelectedView] = useState<string>("overview");

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      <DashboardHeader />

      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
        <div className="space-y-3 border-b border-gray-100 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:space-y-0 sm:gap-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900">
              Financial insights
            </h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Track performance across your store
            </p>
          </div>

          <AnimatedTabBar
            tabs={tabs}
            value={selectedView}
            onChange={setSelectedView}
            className="sm:w-auto sm:max-w-full"
          />
        </div>

        <div className="overflow-x-hidden p-3.5 sm:p-6">
          <div
            key={selectedView}
            className="min-w-0 animate-in fade-in-0 slide-in-from-bottom-2 duration-300"
          >
            {selectedView === "overview" && <OverviewCards />}
            {selectedView === "purchase-expense" && <PurchaseExpenseSection />}
            {selectedView === "revenue" && <RevenueSection />}
            {selectedView === "cashbanks" && <CashAndBank />}
          </div>
        </div>
      </section>
    </div>
  );
}
