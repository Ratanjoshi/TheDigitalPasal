import cn from "clsx";
import type { LucideIcon } from "lucide-react";

type Accent =
  | "primary"
  | "emerald"
  | "rose"
  | "amber"
  | "slate"
  | "violet"
  | "teal"
  | "orange";

const accentStyles: Record<
  Accent,
  { icon: string; border: string; value: string; glow: string }
> = {
  primary: {
    icon: "bg-primaryColor/10 text-primaryColor",
    border: "border-l-primaryColor",
    value: "text-primaryColor",
    glow: "from-primaryColor/8",
  },
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    border: "border-l-emerald-500",
    value: "text-emerald-700",
    glow: "from-emerald-500/10",
  },
  rose: {
    icon: "bg-rose-50 text-rose-600",
    border: "border-l-rose-500",
    value: "text-rose-700",
    glow: "from-rose-500/10",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600",
    border: "border-l-amber-500",
    value: "text-amber-700",
    glow: "from-amber-500/10",
  },
  slate: {
    icon: "bg-slate-100 text-slate-600",
    border: "border-l-slate-400",
    value: "text-slate-800",
    glow: "from-slate-400/10",
  },
  violet: {
    icon: "bg-violet-50 text-violet-600",
    border: "border-l-violet-500",
    value: "text-violet-700",
    glow: "from-violet-500/10",
  },
  teal: {
    icon: "bg-teal-50 text-teal-600",
    border: "border-l-teal-500",
    value: "text-teal-700",
    glow: "from-teal-500/10",
  },
  orange: {
    icon: "bg-orange-50 text-orange-600",
    border: "border-l-orange-500",
    value: "text-orange-700",
    glow: "from-orange-500/10",
  },
};

export default function SummaryCard({
  title,
  value,
  gradient,
  Icon,
  className,
  variant = "gradient",
  accent = "primary",
  compact = false,
}: {
  title: string;
  value: string;
  gradient?: string;
  Icon: LucideIcon;
  className?: string;
  variant?: "gradient" | "soft";
  accent?: Accent;
  compact?: boolean;
}) {
  if (variant === "soft") {
    const styles = accentStyles[accent];
    return (
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm",
          "border-l-[3px] transition-all duration-300 hover:shadow-md",
          styles.border,
          compact ? "p-3.5 sm:p-5" : "p-4 sm:p-5",
          className,
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent opacity-80",
            styles.glow,
          )}
        />
        <div className="relative flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "font-medium text-gray-500 truncate",
                compact ? "text-[11px] leading-tight sm:text-sm" : "text-sm",
              )}
            >
              {title}
            </p>
            <p
              className={cn(
                "font-bold tracking-tight truncate",
                compact
                  ? "mt-1.5 text-[1.05rem] leading-none sm:mt-2 sm:text-2xl"
                  : "mt-2 text-xl sm:text-2xl",
                styles.value,
              )}
            >
              {value}
            </p>
          </div>
          <div
            className={cn(
              "shrink-0 rounded-xl flex items-center justify-center",
              compact
                ? "h-8 w-8 sm:h-11 sm:w-11"
                : "h-10 w-10 sm:h-11 sm:w-11",
              styles.icon,
            )}
          >
            <Icon
              className={compact ? "h-3.5 w-3.5 sm:h-5 sm:w-5" : "h-5 w-5"}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden shadow-sm border border-gray-200",
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-r opacity-90",
          gradient || "from-primaryColor to-primaryColor/80",
        )}
      />
      <div className="relative p-5 flex items-center justify-between text-white">
        <div className="min-w-0">
          <div className="text-sm opacity-90">{title}</div>
          <div className="text-xl sm:text-2xl font-semibold mt-1 truncate">
            {value}
          </div>
        </div>
        <div className="h-11 w-11 shrink-0 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
