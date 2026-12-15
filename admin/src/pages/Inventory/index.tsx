import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  AlertTriangle,
  Ban,
  Layers,
  Upload,
} from "lucide-react";
import { INVENTORY_BULK_UPLOAD_ROUTE } from "@/routes/routeNames";
import PageHeader from "@/components/PageHeader";
import Table from "@/components/Table";
import Loader from "@/components/Loader";
import { FilterSelect } from "@/components/Select/FilterSelect";
import usePagination from "@/hooks/usePagination";
import useDebounce from "@/hooks/useDebounce";
import { checkAccess } from "@/utils/accessHelper";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { handleError, handleResponse } from "@/utils/responseHandler";
import {
  useCreateApiMutation,
  useGetApiQuery,
} from "@/redux/services/crudApi";
import { useListAllProductCategoryQuery } from "@/redux/services/productCategory";
import { INVENTORY_URL } from "@/constants/apiUrlConstants";
import { CurrencySign } from "@/constants";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import AdjustStockModal, {
  type AdjustPayload,
  type StockRow,
} from "./AdjustStockModal";

type StockStatusFilter = "all" | "low_stock" | "out_of_stock";

function statusBadge(status: string) {
  const base =
    "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize";
  if (status === "in_stock")
    return `${base} bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10`;
  if (status === "low_stock")
    return `${base} bg-amber-50 text-amber-800 ring-1 ring-amber-600/10`;
  if (status === "out_of_stock")
    return `${base} bg-red-50 text-red-700 ring-1 ring-red-600/10`;
  return `${base} bg-gray-100 text-gray-600`;
}

function statusLabel(status: string) {
  if (status === "in_stock") return "In stock";
  if (status === "low_stock") return "Low";
  if (status === "out_of_stock") return "Out";
  return status;
}

function ItemThumb({ src, alt }: { src?: string | null; alt: string }) {
  const [imageSrc, setImageSrc] = useState(
    src ? buildAssetUrl(src) : DishPlaceHolder,
  );
  return (
    <img
      src={imageSrc}
      alt={alt}
      className="h-11 w-11 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"
      onError={() => setImageSrc(DishPlaceHolder)}
    />
  );
}

function filterBtnClass(active: boolean, tone: "slate" | "amber" | "red") {
  if (!active) {
    return "border-gray-300 bg-white text-gray-700 hover:bg-gray-50";
  }
  if (tone === "amber") {
    return "border-amber-300 bg-amber-50 text-amber-900";
  }
  if (tone === "red") {
    return "border-red-300 bg-red-50 text-red-900";
  }
  return "border-primaryColor/40 bg-primaryColor/10 text-primaryColor";
}

export default function Inventory() {
  const inventoryAccess = checkAccess("Inventory");
  const productAccess = checkAccess("Product");
  const canView =
    inventoryAccess.includes("view") || productAccess.includes("view");
  const canAdjust =
    inventoryAccess.includes("edit") || productAccess.includes("edit");

  const { query, handlePagination } = usePagination({ page: 1, limit: 20 });
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 350);
  const [categoryId, setCategoryId] = useState("");
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>("all");
  const [adjustRow, setAdjustRow] = useState<StockRow | null>(null);

  useEffect(() => {
    handlePagination({ page: 1, limit: query.limit });
  }, [debouncedSearch, categoryId, stockStatus]);

  const flatListUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(query.page));
    params.set("limit", String(query.limit));
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (stockStatus !== "all") params.set("stockStatus", stockStatus);
    return `${INVENTORY_URL}list?${params.toString()}`;
  }, [query.page, query.limit, debouncedSearch, categoryId, stockStatus]);

  const {
    data: stockResp,
    isSuccess,
    isLoading,
    refetch,
  } = useGetApiQuery(
    { url: flatListUrl },
    { skip: !canView, refetchOnMountOrArgChange: true },
  );

  const { data: summaryResp, refetch: refetchSummary } = useGetApiQuery(
    { url: `${INVENTORY_URL}summary` },
    { skip: !canView, refetchOnMountOrArgChange: true },
  );

  const { data: categoriesData } = useListAllProductCategoryQuery({
    page: 1,
    limit: 200,
  });

  const [adjustApi, { isLoading: adjusting }] = useCreateApiMutation();

  const summary = summaryResp?.data;
  const rows: StockRow[] = isSuccess ? stockResp?.data?.data || [] : [];
  const pagination = {
    page: stockResp?.data?.page ?? query.page,
    limit: stockResp?.data?.limit ?? query.limit,
    total: stockResp?.data?.total ?? 0,
    totalPages: stockResp?.data?.totalPages ?? 0,
  };

  const categoryOptions = useMemo(() => {
    const list = categoriesData?.data?.data || [];
    return [
      { label: "All categories", value: "" },
      ...list.map((c: { id: number; name: string }) => ({
        label: c.name,
        value: String(c.id),
      })),
    ];
  }, [categoriesData]);

  const handleAdjust = async (payload: AdjustPayload) => {
    try {
      const response = await adjustApi({
        url: `${INVENTORY_URL}adjust`,
        body: payload,
      }).unwrap();
      handleResponse({
        res: response,
        successMessage: "Stock updated",
        onSuccess: () => {
          setAdjustRow(null);
          refetch();
          refetchSummary();
        },
      });
    } catch (error) {
      handleError({ error });
    }
  };

  const headers = [
    "Item",
    "Category",
    "Size",
    "SKU",
    "On hand",
    "Status",
    "Price",
    canAdjust ? "Actions" : null,
  ].filter(Boolean) as string[];

  const tableData = rows.map((row: any) => {
    const cells: any[] = [
      <div className="flex min-w-[220px] max-w-sm items-center gap-3">
        <ItemThumb src={row.imageUrl} alt={row.productName} />
        <div className="min-w-0">
          <p className="truncate font-medium text-gray-900">{row.productName}</p>
          {row.trackLevel === "variant" ? (
            <p className="text-xs text-gray-500">Size-tracked</p>
          ) : (
            <p className="text-xs text-gray-500">One stock unit</p>
          )}
        </div>
      </div>,
      <span className="text-gray-700">{row.categoryName || "—"}</span>,
      <span className="font-medium text-gray-900">
        {row.variantName || "—"}
      </span>,
      <span className="font-mono text-xs text-gray-600">
        {row.productCode || "—"}
      </span>,
      <span className="tabular-nums font-semibold text-gray-900">
        {row.quantity}
      </span>,
      <span className={statusBadge(row.stockStatus)}>
        {statusLabel(row.stockStatus)}
      </span>,
      <span className="tabular-nums text-gray-800">
        {CurrencySign}
        {Number(row.price || 0).toFixed(2)}
      </span>,
    ];

    if (canAdjust) {
      cells.push(
        <button
          type="button"
          onClick={() => setAdjustRow(row)}
          className="inline-flex h-8 items-center rounded-lg bg-primaryColor px-3 text-xs font-semibold text-white transition hover:bg-primaryColor/90"
        >
          Adjust
        </button>,
      );
    }

    return cells;
  });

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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Stock</h2>
            <p className="mt-1 text-sm text-gray-500">
              What’s on the floor by category and size — receive stock, recount,
              and catch low sizes before they sell out.
            </p>
          </div>
          {canAdjust ? (
            <Link
              to={INVENTORY_BULK_UPLOAD_ROUTE}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-primaryColor px-3 text-sm font-semibold text-white transition hover:bg-primaryColor/90"
            >
              <Upload size={15} />
              Bulk upload
            </Link>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <Package size={14} /> SKUs tracked
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900">
              {summary?.totalSkus ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <Layers size={14} /> Units on hand
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900">
              {summary?.totalUnits ?? "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setStockStatus((s) => (s === "low_stock" ? "all" : "low_stock"))
            }
            className={`rounded-xl border p-3 text-left transition ${
              stockStatus === "low_stock"
                ? "border-amber-300 bg-amber-50 ring-2 ring-amber-200"
                : "border-amber-100 bg-amber-50/60 hover:border-amber-200"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
              <AlertTriangle size={14} /> Low stock
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-amber-900">
              {summary?.lowStock ?? "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-700/80">
              ≤ {summary?.lowStockAt ?? 5} units · click to filter
            </p>
          </button>
          <button
            type="button"
            onClick={() =>
              setStockStatus((s) =>
                s === "out_of_stock" ? "all" : "out_of_stock",
              )
            }
            className={`rounded-xl border p-3 text-left transition ${
              stockStatus === "out_of_stock"
                ? "border-red-300 bg-red-50 ring-2 ring-red-200"
                : "border-red-100 bg-red-50/60 hover:border-red-200"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-red-700">
              <Ban size={14} /> Out of stock
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-red-900">
              {summary?.outOfStock ?? "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-red-700/80">
              Click to filter
            </p>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ["all", "All stock", "slate"],
              ["low_stock", "Low stock", "amber"],
              ["out_of_stock", "Out of stock", "red"],
            ] as const
          ).map(([value, label, tone]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStockStatus(value)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition ${filterBtnClass(
                stockStatus === value,
                tone,
              )}`}
            >
              {value === "low_stock" ? <AlertTriangle size={14} /> : null}
              {value === "out_of_stock" ? <Ban size={14} /> : null}
              {label}
            </button>
          ))}
        </div>

        <PageHeader
          compact
          hasAddButton={false}
          handleReloadButton={() => {
            setSearchTerm("");
            setCategoryId("");
            setStockStatus("all");
            handlePagination({ page: 1, limit: query.limit });
            refetch();
            refetchSummary();
          }}
        >
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                strokeWidth={2}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search garment, size, SKU…"
                className="h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-primaryColor/40 focus:ring-2 focus:ring-primaryColor/15"
              />
            </div>
            <div className="w-full sm:w-44">
              <FilterSelect
                label="Category"
                value={categoryId}
                options={categoryOptions}
                triggerClassName="h-10 w-full"
                handleChange={(value) => setCategoryId(String(value))}
              />
            </div>
          </div>
        </PageHeader>
      </div>

      {isLoading ? (
        <Loader />
      ) : (
        <Table
          headers={headers}
          data={tableData}
          pagination={pagination}
          handlePagination={handlePagination}
          centerColumns={[4, 5, 6, 7]}
        />
      )}

      <AdjustStockModal
        open={!!adjustRow}
        row={adjustRow}
        saving={adjusting}
        onClose={() => setAdjustRow(null)}
        onSubmit={handleAdjust}
      />
    </div>
  );
}
