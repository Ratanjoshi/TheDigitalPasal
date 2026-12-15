import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { checkAccess } from "@/utils/accessHelper";
import { getToken } from "@/utils/tokenHandler";
import { BACKEND_BASE_URL } from "@/constants";
import { INVENTORY_URL } from "@/constants/apiUrlConstants";
import { INVENTORY_LIST_ROUTE } from "@/routes/routeNames";
import { useGetApiQuery } from "@/redux/services/crudApi";
import Toast from "@/components/Toast";

type BulkResult = {
  updated: number;
  failed: number;
  skipped?: number;
  errors: { row: number; sku?: string; message: string }[];
};

type ReviewRow = {
  excelRow: number;
  sku: string;
  productName: string;
  size: string;
  currentQty: number | null;
  quantity: number | null;
  mode: "recount" | "received";
  note: string;
  previewAfter: number | null;
  status: "ok" | "error" | "skipped";
  message: string;
};

const normalizeHeader = (value: string) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const pickCell = (row: Record<string, unknown>, aliases: string[]) => {
  const entries = Object.entries(row || {});
  for (const alias of aliases) {
    const want = normalizeHeader(alias);
    const match = entries.find(([key]) => normalizeHeader(key) === want);
    if (match && match[1] != null && String(match[1]).trim() !== "") {
      return String(match[1]).trim();
    }
  }
  return "";
};

const resolveMode = (raw: string): "recount" | "received" => {
  const value = String(raw || "recount")
    .trim()
    .toLowerCase();
  if (
    ["received", "receive", "add", "in", "stockin", "stock in"].includes(value)
  ) {
    return "received";
  }
  return "recount";
};

export default function InventoryBulkUpload() {
  const inventoryAccess = checkAccess("Inventory");
  const productAccess = checkAccess("Product");
  const canView =
    inventoryAccess.includes("view") || productAccess.includes("view");
  const canUpload =
    inventoryAccess.includes("edit") || productAccess.includes("edit");

  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reviewRows, setReviewRows] = useState<ReviewRow[] | null>(null);
  const [result, setResult] = useState<BulkResult | null>(null);

  const templateUrl = useMemo(
    () => `${INVENTORY_URL}list?page=1&limit=5000`,
    [],
  );
  const { data: stockResp, isFetching: loadingTemplate } = useGetApiQuery(
    { url: templateUrl },
    { skip: !canView, refetchOnMountOrArgChange: true },
  );

  const stockIndex = useMemo(() => {
    const map = new Map<
      string,
      { productName: string; quantity: number; size: string }
    >();
    for (const row of stockResp?.data?.data || []) {
      const sku = String(row.productCode || "")
        .trim()
        .toLowerCase();
      if (!sku) continue;
      const size = String(row.variantName || "")
        .trim()
        .toLowerCase();
      map.set(`${sku}::${size}`, {
        productName: row.productName || "",
        quantity: Number(row.quantity) || 0,
        size: row.variantName || "",
      });
    }
    return map;
  }, [stockResp]);

  const downloadTemplate = () => {
    const rows = stockResp?.data?.data || [];
    const sheetRows =
      rows.length > 0
        ? rows.map((row: any) => ({
            SKU: row.productCode || "",
            Product: row.productName || "",
            Size: row.variantName || "",
            Quantity: row.quantity ?? 0,
            Mode: "recount",
            Note: "",
          }))
        : [
            {
              SKU: "AC-FT-001",
              Product: "Example product",
              Size: "XL",
              Quantity: 10,
              Mode: "recount",
              Note: "Opening count",
            },
          ];

    const worksheet = XLSX.utils.json_to_sheet(sheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Stock");
    const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buffer], { type: "application/octet-stream" }),
      "inventory-stock-template.xlsx",
    );
  };

  const buildReview = async (selected: File) => {
    setParsing(true);
    setResult(null);
    try {
      const buffer = await selected.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        throw new Error("File has no sheets");
      }
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        workbook.Sheets[sheetName],
        { defval: "" },
      );
      if (!rawRows.length) {
        throw new Error("File has no data rows");
      }

      const built: ReviewRow[] = rawRows.map((row, index) => {
        const excelRow = index + 2;
        const sku = pickCell(row, [
          "SKU",
          "Product Code",
          "ProductCode",
          "Code",
        ]);
        const size = pickCell(row, [
          "Size",
          "Variant",
          "Size Name",
          "Variant Name",
        ]);
        const qtyRaw = pickCell(row, [
          "Quantity",
          "Qty",
          "On Hand",
          "OnHand",
          "Stock",
          "Count",
        ]);
        const mode = resolveMode(
          pickCell(row, ["Mode", "Type", "Action", "Method"]),
        );
        const note = pickCell(row, ["Note", "Notes", "Remark", "Remarks"]);

        if (!sku && !qtyRaw) {
          return {
            excelRow,
            sku: "",
            productName: "",
            size,
            currentQty: null,
            quantity: null,
            mode,
            note,
            previewAfter: null,
            status: "skipped",
            message: "Empty row",
          };
        }

        if (!sku) {
          return {
            excelRow,
            sku: "",
            productName: "",
            size,
            currentQty: null,
            quantity: null,
            mode,
            note,
            previewAfter: null,
            status: "error",
            message: "Missing SKU / Product Code",
          };
        }

        const quantity = Number(qtyRaw);
        if (
          !Number.isFinite(quantity) ||
          quantity < 0 ||
          !Number.isInteger(quantity)
        ) {
          return {
            excelRow,
            sku,
            productName: "",
            size,
            currentQty: null,
            quantity: null,
            mode,
            note,
            previewAfter: null,
            status: "error",
            message: "Quantity must be a whole number ≥ 0",
          };
        }

        if (mode === "received" && quantity <= 0) {
          return {
            excelRow,
            sku,
            productName: "",
            size,
            currentQty: null,
            quantity,
            mode,
            note,
            previewAfter: null,
            status: "error",
            message: "Received mode needs quantity > 0",
          };
        }

        const key = `${sku.toLowerCase()}::${size.toLowerCase()}`;
        const fallbackKey = `${sku.toLowerCase()}::`;
        const match = stockIndex.get(key) || stockIndex.get(fallbackKey);

        if (!match) {
          return {
            excelRow,
            sku,
            productName: "",
            size,
            currentQty: null,
            quantity,
            mode,
            note,
            previewAfter: null,
            status: "error",
            message: size
              ? `No match for SKU "${sku}" / Size "${size}"`
              : `No product found for SKU "${sku}"`,
          };
        }

        const currentQty = match.quantity;
        const previewAfter =
          mode === "recount" ? quantity : currentQty + quantity;

        return {
          excelRow,
          sku,
          productName: match.productName,
          size: size || match.size || "",
          currentQty,
          quantity,
          mode,
          note,
          previewAfter,
          status: "ok",
          message:
            mode === "recount"
              ? `Set on hand to ${quantity}`
              : `Add ${quantity} → ${previewAfter}`,
        };
      });

      setReviewRows(built);
      const okCount = built.filter((r) => r.status === "ok").length;
      const errCount = built.filter((r) => r.status === "error").length;
      if (okCount === 0) {
        Toast(
          errCount
            ? "No valid rows to apply — fix errors below"
            : "No stock rows found in this file",
          "warning",
        );
      }
    } catch (error: any) {
      setReviewRows(null);
      Toast(error?.message || "Could not read file", "error");
    } finally {
      setParsing(false);
    }
  };

  const handleFileChange = async (selected: File | null) => {
    setFile(selected);
    setReviewRows(null);
    setResult(null);
    if (selected) {
      await buildReview(selected);
    }
  };

  const handleConfirmApply = async () => {
    if (!file || !canUpload || !reviewRows) return;
    const ready = reviewRows.filter((r) => r.status === "ok");
    if (!ready.length) {
      Toast("Nothing valid to apply", "warning");
      return;
    }

    setUploading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = getToken("token");
      const response = await fetch(
        `${BACKEND_BASE_URL}${INVENTORY_URL}bulk-upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Admin ${token}`,
          },
          body: formData,
        },
      );
      const json = await response.json();
      if (!response.ok && !json?.data) {
        throw new Error(json?.msg || json?.message || "Upload failed");
      }
      const data = (json?.data || {}) as BulkResult;
      setResult({
        updated: data.updated || 0,
        failed: data.failed || 0,
        skipped: data.skipped || 0,
        errors: data.errors || [],
      });
      if ((data.failed || 0) === 0) {
        Toast(json?.msg || `Updated ${data.updated} row(s)`, "success");
      } else {
        Toast(
          json?.msg ||
            `Updated ${data.updated}, failed ${data.failed}. Check the error list.`,
          "warning",
        );
      }
      setFile(null);
      setReviewRows(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (error: any) {
      Toast(error?.message || "Bulk upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setFile(null);
    setReviewRows(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const reviewStats = useMemo(() => {
    if (!reviewRows) return null;
    return {
      total: reviewRows.length,
      ok: reviewRows.filter((r) => r.status === "ok").length,
      error: reviewRows.filter((r) => r.status === "error").length,
      skipped: reviewRows.filter((r) => r.status === "skipped").length,
    };
  }, [reviewRows]);

  if (!canView) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        You do not have permission to view inventory.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <Link
          to={INVENTORY_LIST_ROUTE}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={14} />
          Back to stock
        </Link>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Upload size={18} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Bulk upload</h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload a file, review the changes, then confirm to apply stock.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-3 text-sm text-gray-700">
            <p className="font-medium text-gray-900">1. Download template</p>
            <p className="mt-1 text-xs text-gray-500">
              Pre-filled with current stock. Edit Quantity, then re-upload.
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-3 text-sm text-gray-700">
            <p className="font-medium text-gray-900">2. Review changes</p>
            <p className="mt-1 text-xs text-gray-500">
              Check current vs new qty before anything is saved.
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-3 text-sm text-gray-700">
            <p className="font-medium text-gray-900">3. Confirm & apply</p>
            <p className="mt-1 text-xs text-gray-500">
              <span className="font-medium">recount</span> sets count.{" "}
              <span className="font-medium">received</span> adds stock.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={downloadTemplate}
            disabled={loadingTemplate}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <Download size={16} />
            {loadingTemplate ? "Loading…" : "Download template"}
          </button>

          {!canUpload ? (
            <p className="text-sm text-amber-700">
              You can download the template, but need edit access to upload.
            </p>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white px-3 text-sm text-gray-700 hover:border-primaryColor/40 hover:bg-slate-50">
                <FileSpreadsheet size={16} className="text-gray-500" />
                <span className="truncate max-w-[180px]">
                  {file ? file.name : "Choose .xlsx / .csv"}
                </span>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileChange(e.target.files?.[0] || null);
                  }}
                />
              </label>
              {file ? (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-300 px-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Clear
                </button>
              ) : null}
            </div>
          )}
        </div>
        {parsing ? (
          <p className="mt-3 text-sm text-gray-500">Reading file for review…</p>
        ) : null}
      </div>

      {reviewRows && reviewStats ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Review before applying
              </h3>
              <p className="mt-0.5 text-xs text-gray-500">
                Nothing is saved until you confirm.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800">
                Ready {reviewStats.ok}
              </span>
              <span className="rounded-lg bg-red-50 px-3 py-1.5 font-medium text-red-800">
                Errors {reviewStats.error}
              </span>
              {reviewStats.skipped ? (
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                  Skipped {reviewStats.skipped}
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-4 max-h-[28rem] overflow-auto rounded-lg border border-gray-100">
            <table className="min-w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2">Row</th>
                  <th className="px-3 py-2">SKU</th>
                  <th className="px-3 py-2">Item</th>
                  <th className="px-3 py-2">Size</th>
                  <th className="px-3 py-2">Current</th>
                  <th className="px-3 py-2">New / Add</th>
                  <th className="px-3 py-2">After</th>
                  <th className="px-3 py-2">Mode</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reviewRows.map((row) => (
                  <tr
                    key={row.excelRow}
                    className={
                      row.status === "error"
                        ? "bg-red-50/40"
                        : row.status === "skipped"
                          ? "bg-slate-50/60 text-gray-400"
                          : ""
                    }
                  >
                    <td className="px-3 py-2 tabular-nums text-gray-500">
                      {row.excelRow}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">
                      {row.sku || "—"}
                    </td>
                    <td className="px-3 py-2">{row.productName || "—"}</td>
                    <td className="px-3 py-2">{row.size || "—"}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {row.currentQty ?? "—"}
                    </td>
                    <td className="px-3 py-2 tabular-nums font-medium">
                      {row.quantity ?? "—"}
                    </td>
                    <td className="px-3 py-2 tabular-nums font-semibold text-gray-900">
                      {row.previewAfter ?? "—"}
                    </td>
                    <td className="px-3 py-2 capitalize">{row.mode}</td>
                    <td className="px-3 py-2">
                      {row.status === "ok" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 size={14} />
                          {row.message}
                        </span>
                      ) : row.status === "error" ? (
                        <span className="inline-flex items-start gap-1 text-red-700">
                          <AlertCircle size={14} className="mt-0.5 shrink-0" />
                          {row.message}
                        </span>
                      ) : (
                        <span className="text-gray-400">{row.message}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={clearSelection}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canUpload || uploading || reviewStats.ok === 0}
              onClick={handleConfirmApply}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primaryColor px-4 text-sm font-semibold text-white transition hover:bg-primaryColor/90 disabled:opacity-50"
            >
              <Upload size={16} />
              {uploading
                ? "Applying…"
                : `Confirm & apply ${reviewStats.ok} row${reviewStats.ok === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-900">Apply result</h3>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800">
              Updated {result.updated}
            </span>
            <span className="rounded-lg bg-red-50 px-3 py-1.5 font-medium text-red-800">
              Failed {result.failed}
            </span>
            {result.skipped ? (
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                Skipped {result.skipped}
              </span>
            ) : null}
          </div>

          {result.errors?.length > 0 ? (
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-900">
                <AlertCircle size={16} className="text-amber-600" />
                Row errors
              </div>
              <div className="max-h-72 divide-y divide-gray-100 overflow-auto rounded-lg border border-gray-100">
                {result.errors.map((err, idx) => (
                  <div
                    key={`${err.row}-${idx}`}
                    className="flex flex-wrap items-start justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        Row {err.row}
                        {err.sku ? ` · ${err.sku}` : ""}
                      </p>
                      <p className="text-gray-600">{err.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
