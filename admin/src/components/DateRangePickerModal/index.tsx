import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import "./date-range.css";

export interface DateRangeSelection {
  startDate: Date;
  endDate: Date;
  key: string;
}

interface DateRangePickerModalProps {
  open: boolean;
  onClose: () => void;
  dateRange: DateRangeSelection;
  onChange: (ranges: { selection: DateRangeSelection }) => void;
  title?: string;
}

export default function DateRangePickerModal({
  open,
  onClose,
  dateRange,
  onChange,
  title = "Select date range",
}: DateRangePickerModalProps) {
  const [compactPicker, setCompactPicker] = useState(false);

  useEffect(() => {
    const onResize = () => setCompactPicker(window.innerWidth < 1024);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-4">
      <div
        className={`app-date-range-modal relative flex max-h-[min(92vh,640px)] w-full flex-col overflow-hidden rounded-xl bg-white shadow-xl ${
          compactPicker ? "max-w-sm" : "max-w-3xl"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3">
          <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close date picker"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-2 sm:p-3">
          <DateRangePicker
            ranges={[dateRange]}
            onChange={onChange}
            showSelectionPreview
            moveRangeOnFirstSelection={false}
            months={compactPicker ? 1 : 2}
            direction={compactPicker ? "vertical" : "horizontal"}
            staticRanges={compactPicker ? [] : undefined}
            inputRanges={compactPicker ? [] : undefined}
            className="app-date-range-picker"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
