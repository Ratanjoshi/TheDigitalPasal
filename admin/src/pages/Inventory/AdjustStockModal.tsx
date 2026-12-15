import { useEffect, useState } from "react";
import { X } from "lucide-react";

export type StockRow = {
  key: string;
  productId: number;
  productVariantId: number | null;
  productName: string;
  variantName: string | null;
  categoryName: string | null;
  productCode: string | null;
  quantity: number;
  stockStatus: string;
};

export type AdjustPayload = {
  productId: number;
  productVariantId?: number | null;
  type: "received" | "returned" | "damaged" | "shrinkage" | "recount";
  quantity: number;
  note?: string;
};

const REASONS: { value: AdjustPayload["type"]; label: string; hint: string }[] =
  [
    {
      value: "received",
      label: "Stock in",
      hint: "New delivery or supplier restock",
    },
    {
      value: "returned",
      label: "Customer return",
      hint: "Returned garment back on rack",
    },
    {
      value: "recount",
      label: "Stock count",
      hint: "Set the actual count after a floor check",
    },
    {
      value: "damaged",
      label: "Damaged",
      hint: "Unsellable — stained, torn, defective",
    },
    {
      value: "shrinkage",
      label: "Shrinkage",
      hint: "Missing / theft / unexplained loss",
    },
  ];

type Props = {
  open: boolean;
  row: StockRow | null;
  saving?: boolean;
  onClose: () => void;
  onSubmit: (payload: AdjustPayload) => Promise<void> | void;
};

export default function AdjustStockModal({
  open,
  row,
  saving = false,
  onClose,
  onSubmit,
}: Props) {
  const [type, setType] = useState<AdjustPayload["type"]>("received");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open || !row) return;
    setType("received");
    setQuantity("1");
    setNote("");
  }, [open, row?.key]);

  useEffect(() => {
    if (!open || !row) return;
    setQuantity(type === "recount" ? String(row.quantity) : "1");
  }, [type, open, row?.key, row?.quantity]);

  if (!open || !row) return null;

  const qtyNum = Number(quantity);
  const canSubmit =
    !saving &&
    Number.isFinite(qtyNum) &&
    qtyNum >= 0 &&
    (type === "recount" || qtyNum > 0);

  const previewAfter =
    type === "recount"
      ? Math.max(0, qtyNum || 0)
      : ["received", "returned"].includes(type)
        ? row.quantity + Math.max(0, qtyNum || 0)
        : Math.max(0, row.quantity - Math.max(0, qtyNum || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-t-2xl border border-gray-200 bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900">
              Adjust stock
            </h2>
            <p className="mt-0.5 truncate text-sm text-gray-500">
              {row.productName}
              {row.variantName ? ` · ${row.variantName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
            On hand now:{" "}
            <span className="font-semibold tabular-nums">{row.quantity}</span>
            {row.productCode ? (
              <span className="ml-2 text-slate-400">· {row.productCode}</span>
            ) : null}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Reason
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {REASONS.map((reason) => (
                <button
                  key={reason.value}
                  type="button"
                  onClick={() => setType(reason.value)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    type === reason.value
                      ? "border-primaryColor bg-primaryColor/5 ring-1 ring-primaryColor/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="block text-sm font-semibold text-gray-900">
                    {reason.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    {reason.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="adjust-qty"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              {type === "recount" ? "Counted quantity" : "Units"}
            </label>
            <input
              id="adjust-qty"
              type="number"
              min={0}
              step={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-11 w-full rounded-xl border border-gray-300 px-3 text-sm outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              After this change:{" "}
              <span className="font-semibold tabular-nums text-gray-800">
                {previewAfter}
              </span>
            </p>
          </div>

          <div>
            <label
              htmlFor="adjust-note"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Note <span className="font-normal normal-case">(optional)</span>
            </label>
            <textarea
              id="adjust-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Invoice #, rack location, damage detail…"
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
            />
          </div>
        </div>

        <div className="flex gap-2 border-t border-gray-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() =>
              onSubmit({
                productId: row.productId,
                productVariantId: row.productVariantId,
                type,
                quantity: qtyNum,
                note: note.trim() || undefined,
              })
            }
            className="h-10 flex-1 rounded-xl bg-primaryColor text-sm font-semibold text-white transition hover:bg-primaryColor/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save adjustment"}
          </button>
        </div>
      </div>
    </div>
  );
}
