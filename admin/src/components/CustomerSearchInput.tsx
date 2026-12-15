import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type CustomerOption = {
  id: number;
  firstName?: string;
  lastName?: string;
  mobileNo?: string;
  email?: string;
};

type CustomerSearchInputProps = {
  query: string;
  onQueryChange: (value: string) => void;
  selectedLabel: string | null;
  onSelect: (customer: CustomerOption) => void;
  onClear: () => void;
  customers: CustomerOption[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  placeholder?: string;
  className?: string;
};

export default function CustomerSearchInput({
  query,
  onQueryChange,
  selectedLabel,
  onSelect,
  onClear,
  customers,
  loading = false,
  error = false,
  onRetry,
  placeholder = "Search by name, phone or email",
  className,
}: CustomerSearchInputProps) {
  const listboxId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const showMenu =
    isOpen &&
    !selectedLabel &&
    query.trim().length > 0 &&
    (loading || customers.length > 0 || error);

  const updateMenuPosition = () => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    setMenuStyle({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    });
  };

  useEffect(() => {
    if (!showMenu) return;

    updateMenuPosition();

    const handleReposition = () => updateMenuPosition();
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [showMenu, query, customers.length, loading, error]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        anchorRef.current?.contains(target) ||
        listRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={anchorRef} className={cn("relative", className)}>
      <input
        type="search"
        value={selectedLabel ?? query}
        onChange={(event) => {
          if (selectedLabel) return;
          onQueryChange(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => {
          if (!selectedLabel) setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setIsOpen(false);
        }}
        placeholder={selectedLabel ? undefined : placeholder}
        autoComplete="off"
        aria-expanded={showMenu}
        aria-controls={showMenu ? listboxId : undefined}
        className="input-field w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
        readOnly={Boolean(selectedLabel)}
      />

      {selectedLabel ? (
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-red-500 hover:underline"
          onClick={() => {
            onClear();
            setIsOpen(false);
          }}
        >
          Clear
        </button>
      ) : null}

      {showMenu &&
        createPortal(
          <div
            ref={listRef}
            id={listboxId}
            role="listbox"
            style={{
              position: "fixed",
              top: menuStyle.top,
              left: menuStyle.left,
              width: menuStyle.width,
              zIndex: 60,
            }}
            className="max-h-60 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg"
          >
            {loading ? (
              <p className="px-3 py-2 text-sm text-gray-500">
                Loading customers...
              </p>
            ) : customers.length > 0 ? (
              customers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  role="option"
                  className="w-full border-b border-gray-50 px-3 py-2 text-left last:border-b-0 hover:bg-slate-50"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onSelect(customer);
                    onQueryChange("");
                    setIsOpen(false);
                  }}
                >
                  <div className="truncate text-sm font-medium text-gray-900">
                    {customer.firstName} {customer.lastName}
                  </div>
                  <div className="truncate text-xs text-gray-500">
                    {customer.mobileNo || customer.email || "-"}
                  </div>
                </button>
              ))
            ) : error ? (
              <div className="space-y-2 px-3 py-3">
                <p className="text-sm text-red-500">Failed to load customers</p>
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="rounded bg-primaryColor px-3 py-1.5 text-xs text-white hover:opacity-90"
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            ) : (
              <p className="px-3 py-2 text-sm text-gray-500">
                No customers found
              </p>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
