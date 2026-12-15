import OverviewCards from "./OverviewCards";
import DashboardGreeting from "./DashboardGreeting";

type DashboardSummaryProps = {
  compact?: boolean;
};

export default function DashboardSummary({
  compact = false,
}: DashboardSummaryProps) {
  return (
    <div className={compact ? "mb-6" : ""}>
      <DashboardGreeting />
      <OverviewCards compact={compact} />
    </div>
  );
}
