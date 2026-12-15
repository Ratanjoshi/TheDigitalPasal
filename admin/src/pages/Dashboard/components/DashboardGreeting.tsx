import { format, getHours } from "date-fns";
import { useAppSelector } from "@/redux/store/hooks";
import { Sparkles } from "lucide-react";

const getPartOfDay = (date: Date = new Date()): string => {
  const hour = getHours(date);
  if (hour >= 0 && hour < 6) return "Night";
  if (hour >= 6 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 18) return "Afternoon";
  return "Evening";
};

export default function DashboardGreeting() {
  const profileUsername = useAppSelector((state) => state.profile.username);
  const authUsername = useAppSelector((state) => state.auth.username);
  const userName = profileUsername || authUsername;
  const todayDate = format(new Date(), "EEEE, MMMM do, yyyy");

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-primaryColor px-6 py-7 sm:px-8 sm:py-9 text-white shadow-lg">
      <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-12 right-24 h-32 w-32 rounded-full bg-white/5" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            {todayDate}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Good {getPartOfDay()}, {userName}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/75 max-w-xl">
            Your store performance and finances at a glance.
          </p>
        </div>
      </div>
    </div>
  );
}
