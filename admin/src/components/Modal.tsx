import React, { type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: React.ReactNode;
  size?: "small" | "medium" | "large" | "full";
  className?: string;
  footer?: ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "medium",
  className = "",
  footer,
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    small: "max-w-md",
    medium: "max-w-2xl",
    large: "max-w-4xl",
    full: "max-w-full mx-4",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] overflow-y-auto pointer-events-auto"
      data-nested-modal=""
      role="presentation"
    >
      <div className="flex min-h-full items-center justify-center px-4 py-8">
        <div
          className="dialog-overlay fixed inset-0 z-0"
          onClick={onClose}
          aria-hidden="true"
        />

        <div
          className={cn(
            "relative z-10 w-full overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_24px_48px_rgba(15,23,42,0.14)]",
            sizeClasses[size],
            className,
          )}
          role="dialog"
          aria-modal="true"
        >
          {(title || footer) && (
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
              {title ? (
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          )}

          <div className={cn("relative", title || footer ? "px-6 py-5" : "p-0")}>
            {!title && !footer && (
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            {children}
          </div>

          {footer ? (
            <div className="border-t border-gray-100 bg-[#FAFBFC] px-6 py-4">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default Modal;
