import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface ReportSectionProps {
  title: string;
  subtitle?: string;
  total?: ReactNode;
  children: ReactNode;
  isLoading?: boolean;
}

export function ReportSection({
  title,
  subtitle,
  total,
  children,
  isLoading,
}: ReportSectionProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm">
      <div className="flex flex-col gap-2 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          {subtitle ? (
            <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
          ) : null}
        </div>
        {total != null ? (
          <p className="text-lg font-bold tabular-nums text-gray-900 sm:text-xl">
            {total}
          </p>
        ) : null}
      </div>
      <div className="px-4 py-4 sm:px-5 sm:pb-5">
        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-sm text-gray-500">
            Loading...
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export function ReportEmptyState({
  icon: Icon,
  message,
}: {
  icon: LucideIcon;
  message: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50/60 py-8 text-center">
      <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <p className="text-sm font-medium text-gray-500">{message}</p>
    </div>
  );
}
