import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import useTranslation from "@/locale/useTranslation";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export type ConfirmModalVariant = "danger" | "default";

export interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  variant?: ConfirmModalVariant;
  isLoading?: boolean;
  disableConfirm?: boolean;
  children?: ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "sm:max-w-[340px]",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
};

const mobileWidthClass =
  "w-[min(calc(100vw-2.5rem),17.5rem)] max-w-[min(calc(100vw-2.5rem),17.5rem)] sm:w-full";

export default function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  variant = "danger",
  isLoading = false,
  disableConfirm = false,
  children,
  size = "sm",
}: ConfirmModalProps) {
  const translate = useTranslation();

  const handleCancel = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "gap-0 overflow-hidden rounded-2xl border border-gray-200/90 p-0 shadow-none [&>button]:top-3 [&>button]:right-3 sm:[&>button]:top-3.5 sm:[&>button]:right-3.5",
          mobileWidthClass,
          sizeClasses[size],
        )}
      >
        <div className="px-4 pb-2 pt-6 text-center sm:px-6 sm:pt-8">
          <div
            className={cn(
              "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full sm:mb-4 sm:h-14 sm:w-14",
              variant === "danger"
                ? "bg-red-50 text-red-600"
                : "bg-primaryColor/10 text-primaryColor",
            )}
          >
            <AlertTriangle
              className="h-5 w-5 sm:h-6 sm:w-6"
              strokeWidth={2}
              aria-hidden
            />
          </div>

          <DialogTitle className="text-base font-semibold leading-snug text-gray-900 sm:text-[1.125rem]">
            {title}
          </DialogTitle>

          {description ? (
            <DialogDescription className="mx-auto mt-2 max-w-[15rem] text-xs leading-relaxed text-gray-500 sm:max-w-[300px] sm:text-sm">
              {description}
            </DialogDescription>
          ) : null}

          {children ? <div className="mt-4 text-left sm:mt-5">{children}</div> : null}
        </div>

        <div className="grid grid-cols-2 gap-2.5 px-4 pb-5 pt-3 sm:gap-3 sm:px-6 sm:pb-6 sm:pt-4">
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading || disableConfirm}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-white transition focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:px-4",
              variant === "danger"
                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500/30"
                : "bg-primaryColor hover:bg-primaryColor/90 focus-visible:ring-2 focus-visible:ring-primaryColor/30",
            )}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : null}
            {confirmLabel ?? translate("Delete")}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isLoading}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primaryColor/15 disabled:opacity-50 sm:h-11 sm:px-4"
          >
            {cancelLabel ?? translate("Cancel")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
