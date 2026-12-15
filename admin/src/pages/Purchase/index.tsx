import React, { useEffect, useMemo, useState } from "react";
import PageTitle from "@/components/PageTitle";
import Table from "@/components/Table";
import usePagination from "@/hooks/usePagination";
import { PaginationType } from "@/types/commonTypes";
import { CurrencySign } from "@/constants";
import PageHeader from "@/components/PageHeader";
import { useNavigate } from "react-router-dom";
import { PURCHASE_ADD_ROUTE } from "@/routes/routeNames";
import { MdEditSquare } from "react-icons/md";
import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import PageFilterWrapper from "@/components/PageFilterWrapper";
import PageFilterSample from "@/components/PageFilterSample";
import { FilterInput } from "@/components/Input/filterInput";
import { FilterSelect } from "@/components/Select/FilterSelect";
import DateInput from "@/components/DateInput";
import { useForm } from "react-hook-form";
import { UserRound } from "lucide-react";
import { buildQueryString } from "@/utils/generalHelper";
import { PURCHASE_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery, useDeleteApiMutation } from "@/redux/services/crudApi";
import { FaEye } from "react-icons/fa";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { ADToBS } from "bikram-sambat-js";
import { PurchaseFilterSchema, type PurchaseFilterInput } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { subDays, format } from "date-fns";

function toLocalDateString(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return format(d, "yyyy-MM-dd");
}

const Purchase: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteApi] = useDeleteApiMutation();
  const [openDrawer, setOpenDrawer] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(
    null,
  );

  // Filters applied via Search / quick date buttons
  const { control, handleSubmit, reset, setValue, watch } =
    useForm<PurchaseFilterInput>({
      resolver: zodResolver(PurchaseFilterSchema),
      defaultValues: {
        date: undefined as any,
        supplierName: "",
        status: "",
      },
    });
  const [filters, setFilters] = useState<Record<string, any>>({});

  const handleDateChange = (value: Date) => {
    setValue("date", value, { shouldDirty: true, shouldValidate: true });
    setSelectedDateFilter(null);
  };

  const handleResetFilters = () => {
    reset({
      date: undefined,
      supplierName: "",
      status: "",
    });
    setFilters({});
    setSelectedDateFilter(null);
  };

  const applyFilters = (data: PurchaseFilterInput) => {
    const next: Record<string, unknown> = {};
    if (data.date) {
      next.date = data.date;
    }
    if (data.supplierName?.trim()) {
      next.supplierName = data.supplierName.trim();
    }
    if (data.status) {
      next.status = data.status;
    }
    setFilters(next);
  };

  const watchedDate = watch("date");

  const handleViewPurchase = (id: number) => {
    setSelectedId(id);
    setOpenDrawer(true);
  };

  const filterFields = useMemo(
    () => [
      {
        name: "date",
        label: "Date",
        Component: DateInput,
        control,
        handleChange: handleDateChange,
        value: watchedDate,
      },
      {
        name: "supplierName",
        label: "Supplier Name",
        Component: FilterInput,
        control,
        icon: <UserRound className="w-4 h-4" />,
      },
      {
        name: "status",
        label: "Status",
        Component: FilterSelect,
        className: "w-full",
        handleChange: (v: string) => setValue("status", v as any),
        options: [
          { label: "Any", value: "" },
          { label: "Draft", value: "draft" },
          { label: "Completed", value: "completed" },
          { label: "Cancelled", value: "cancelled" },
        ],
        control,
      },
    ],
    [control, watchedDate],
  );

  const { Component } = PageFilterSample(
    filterFields,
    handleSubmit,
    applyFilters,
    handleResetFilters,
  );

  const { query, handlePagination } = usePagination({ page: 1, limit: 10 });

  useEffect(() => {
    handlePagination({ page: 1 });
  }, [filters.date, filters.status, filters.supplierName]);

  // Build server-side query with filters
  const serverUrl = useMemo(() => {
    const search: Record<string, string> = {};
    if (filters?.date) {
      const dateStr =
        filters.date instanceof Date
          ? toLocalDateString(filters.date)
          : String(filters.date).slice(0, 10);
      if (dateStr) search.date = dateStr;
    }
    if (filters?.status) {
      search.status = String(filters.status).toLowerCase();
    }
    if (filters?.supplierName) {
      search.supplierName = String(filters.supplierName).trim();
    }
    return buildQueryString("purchase/list", {
      page: query.page,
      limit: query.limit,
      search,
    });
  }, [filters, query.page, query.limit]);

  const { data: apiData, refetch } = useGetApiQuery({ url: serverUrl });
  // Fetch single purchase when drawer is open
  const { data: purchaseDetailResp } = useGetApiQuery(
    { url: selectedId ? `${PURCHASE_URL}${selectedId}` : "" },
    { skip: !openDrawer || !selectedId },
  );

  const accountUrl = useMemo(
    () => buildQueryString("account/list", { page: 1, limit: 1000 }),
    [],
  );
  const { data: accountsResp } = useGetApiQuery({ url: accountUrl });
  const accountsMap = useMemo(() => {
    const map = new Map<number, string>();
    const rows: any[] =
      (accountsResp as any)?.data?.data || (accountsResp as any)?.data || [];
    rows.forEach((a: any) => {
      if (a?.id != null)
        map.set(Number(a.id), a?.name || a?.accountName || `#${a.id}`);
    });
    return map;
  }, [accountsResp]);

  const rows: any[] = useMemo(() => {
    const d = (apiData as any)?.data;
    if (!d) return [];
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.data)) return d.data;
    return [];
  }, [apiData]);

  const pagination: PaginationType = {
    page: apiData?.data?.total === 0 ? 0 : apiData?.data?.page,
    limit: apiData?.data?.limit,
    total: apiData?.data?.total,
    totalPages: apiData?.data?.totalPages,
  };

  const headers = [
    "S.N",
    "Date (AD)",
    "Date (BS)",
    "Particulars",
    "Supplier",
    "Amount",
    "Paid or Credit",
    "Status",
    "Payment Source",
    "Actions",
  ];

  const handleNewUser = (id: number | null) => {
    id === null
      ? navigate(PURCHASE_ADD_ROUTE)
      : navigate(`${PURCHASE_ADD_ROUTE}${id}`);
  };

  const handleDeleteTrigger = (id: number) => {
    setDeleteId(id);
    setOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return setOpen(false);
    try {
      const response = await deleteApi(`${PURCHASE_URL}${deleteId}`).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => {
          setOpen(false);
          setDeleteId(null);
          refetch();
        },
      });
    } catch (error) {
      handleError({ error });
      setOpen(false);
    }
  };

  const data = rows.map((r: any, index: number) => {
    const id = r?.id ?? r?.purchaseId ?? r?.purchase_id;
    const dateAD = (r?.invoiceDate || r?.date || r?.createdAt || "")
      .toString()
      .slice(0, 10);
    const dateBS = ADToBS(r?.createdAt);
    const particulars = (() => {
      const items: any[] = r?.purchaseItems || r?.items || [];
      if (items.length > 0) {
        const first = items[0];
        return first?.particulars || r?.particulars || "-";
      }
      return r?.particulars || "-";
    })();
    const supplierName = (() => {
      const sup = r?.supplier || r?.vendor;
      return (
        sup?.name ||
        r?.supplierName ||
        r?.vendorName ||
        (r?.supplierId || r?.vendorId
          ? `#${r?.supplierId ?? r?.vendorId}`
          : "-")
      );
    })();
    const amount = r?.totalAmount ?? r?.total ?? r?.amount ?? 0;

    const rawPaymentTerms =
      r?.paymentTerms ??
      r?.paymentTerm ??
      r?.payment_terms ??
      r?.payment_status ??
      r?.paymentStatus ??
      "-";
    const paymentTermsDisplay =
      typeof rawPaymentTerms === "string" && rawPaymentTerms !== "-"
        ? `${rawPaymentTerms}`
            .toLowerCase()
            .replace(/^\w/, (c) => c.toUpperCase())
        : "-";
    const rawStatus = r?.status ?? r?.purchaseStatus ?? r?.state ?? "-";
    const statusDisplay =
      typeof rawStatus === "string" && rawStatus !== "-"
        ? `${rawStatus}`.toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
        : "-";
    const isCompleted =
      typeof rawStatus === "string" &&
      ["completed", "complete"].includes(rawStatus.toLowerCase());
    const paymentSourceName = (() => {
      const acc = r?.account || r?.paymentSource;
      const direct = acc?.name || r?.accountName || r?.paymentSourceName;
      if (direct) return direct;
      const accId = r?.accountId ?? r?.paymentSourceId;
      if (accId != null) {
        const name = accountsMap.get(Number(accId));
        if (name) return name;
        return `#${accId}`;
      }
      return "-";
    })();

    return [
      index + 1 + (pagination.page - 1) * pagination.limit,
      <span key={`ad-${id}`} className="whitespace-nowrap">
        {dateAD}
      </span>,
      <span key={`bs-${id}`} className="whitespace-nowrap">
        {dateBS}
      </span>,
      <span key={`part-${id}`} className="block truncate" title={particulars}>
        {particulars}
      </span>,
      supplierName,
      <span key={`amt-${id}`} className="whitespace-nowrap">
        {CurrencySign}
        {Number(amount).toFixed(2)}
      </span>,
      paymentTermsDisplay,
      statusDisplay,
      paymentSourceName,
      <div
        className="inline-flex items-center justify-center gap-2"
        key={`act-${id}`}
      >
        <FaEye
          size={18}
          title="View Purchase"
          className="shrink-0 cursor-pointer text-[#0090DD]"
          onClick={() => handleViewPurchase(id)}
        />
        <button
          type="button"
          onClick={() => !isCompleted && handleNewUser(id)}
          title={
            isCompleted ? "Completed purchases cannot be edited" : "Edit Purchase"
          }
          disabled={isCompleted}
          className={`shrink-0 ${isCompleted ? "cursor-not-allowed opacity-50" : "hover:text-blue-800"}`}
          aria-disabled={isCompleted}
        >
          <MdEditSquare size={18} className="text-[#0090DD]" />
        </button>
        <DeleteButton onClick={() => handleDeleteTrigger(id)} />
      </div>,
    ];
  });

  return (
    <>
      <PageTitle title="Purchase" />
      <PageHeader
        hasAddButton={true}
        newButtonText="Add New Purchase"
        handleNewButton={() => handleNewUser(null)}
        hasReloadButton={false}
        hasSubText={false}
      />
      <div className="flex items-center gap-2 px-1 py-1.5 sm:px-4 sm:py-2">
        <span className="text-sm font-medium text-gray-700">Quick Date:</span>
        {[
          { label: "Yesterday", value: "yesterday" },
          { label: "Today", value: "today" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              const today = new Date();
              const date =
                item.value === "yesterday" ? subDays(today, 1) : today;
              setValue("date", date, { shouldDirty: true });
              setFilters({ date });
              setSelectedDateFilter(item.value);
            }}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              selectedDateFilter === item.value
                ? "bg-primaryColor text-white"
                : "border border-primaryColor text-primaryColor bg-white hover:bg-blue-50"
            }`}
          >
            {item.label}
          </button>
        ))}
        {selectedDateFilter && (
          <button
            type="button"
            onClick={() => {
              handleResetFilters();
            }}
            className="px-2 py-1 text-sm text-red-500 hover:underline"
          >
            Clear
          </button>
        )}
      </div>
      <PageFilterWrapper title="Purchase Filters">
        {Component}
      </PageFilterWrapper>
      <Table
        headers={headers}
        data={data}
        pagination={pagination}
        handlePagination={handlePagination}
      />

      {/* Drawer */}
      {openDrawer && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => {
              setOpenDrawer(false);
              setSelectedId(null);
            }}
          />
          <div className="absolute right-0 top-0 h-full w-full sm:w-[480px] bg-white shadow-xl border-l border-gray-200 overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Purchase Details</h3>
              <button
                className="px-3 py-1 rounded border hover:bg-gray-50"
                onClick={() => {
                  setOpenDrawer(false);
                  setSelectedId(null);
                }}
              >
                Close
              </button>
            </div>
            <div className="p-4 space-y-4">
              {!purchaseDetailResp ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : (
                (() => {
                  const d: any = (purchaseDetailResp as any)?.data || {};
                  const items: any[] = d?.purchaseItems || d?.items || [];
                  const supplier = d?.supplier || d?.vendor || {};
                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="text-xs text-gray-500">
                            Invoice Date
                          </div>
                          <div className="text-sm font-medium">
                            {(d?.invoiceDate || d?.date || "")
                              .toString()
                              .slice(0, 10) || "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Supplier</div>
                          <div className="text-sm font-medium">
                            {supplier?.name ||
                              d?.supplierName ||
                              d?.vendorName ||
                              "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">
                            Invoice No.
                          </div>
                          <div className="text-sm font-medium">
                            {d?.invoiceNumber || "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">
                            Payment Terms
                          </div>
                          <div className="text-sm font-medium">
                            {d?.paymentTerms || d?.paymentStatus || "-"}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-sm font-semibold">Items</div>
                        <div className="overflow-x-auto rounded border border-gray-200">
                          <table className="w-full min-w-[20rem] text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="border p-2 text-left">#</th>
                                <th className="border p-2 text-left">
                                  Particulars
                                </th>
                                <th className="hidden border p-2 text-left sm:table-cell">
                                  Category
                                </th>
                                <th className="border p-2 text-right">Qty</th>
                                <th className="border p-2 text-right">Rate</th>
                                <th className="border p-2 text-right">Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {items.length === 0 ? (
                                <tr>
                                  <td
                                    className="p-3 text-center text-gray-500"
                                    colSpan={6}
                                  >
                                    No items
                                  </td>
                                </tr>
                              ) : (
                                items.map((it: any, i: number) => (
                                  <tr key={i}>
                                    <td className="border p-2 text-center align-top">
                                      {i + 1}
                                    </td>
                                    <td className="border p-2 align-top break-words">
                                      {it.particulars || "-"}
                                      <div className="mt-0.5 text-xs text-gray-500 sm:hidden">
                                        {it?.category?.name ||
                                          it?.categoryName ||
                                          (it?.categoryId != null
                                            ? `#${it.categoryId}`
                                            : null)}
                                      </div>
                                    </td>
                                    <td className="hidden border p-2 align-top sm:table-cell">
                                      {it?.category?.name ||
                                        it?.categoryName ||
                                        (it?.categoryId != null
                                          ? `#${it.categoryId}`
                                          : "-")}
                                    </td>
                                    <td className="border p-2 text-right align-top tabular-nums">
                                      {it.quantity ?? it.qty ?? 0}
                                    </td>
                                    <td className="border p-2 text-right align-top tabular-nums">
                                      {Number(it.rate ?? 0).toFixed(2)}
                                    </td>
                                    <td className="border p-2 text-right align-top tabular-nums font-medium">
                                      {Number(
                                        (it.quantity ?? it.qty ?? 0) *
                                          (it.rate ?? 0),
                                      ).toFixed(2)}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-4 border-t border-gray-100 pt-3">
                        <div className="min-w-0">
                          <div className="text-xs text-gray-500">Status</div>
                          <div className="text-sm font-medium capitalize">
                            {d?.status || d?.purchaseStatus || "-"}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-xs text-gray-500">
                            Total Amount
                          </div>
                          <div className="text-base font-semibold tabular-nums text-gray-900">
                            {CurrencySign}
                            {Number(d?.totalAmount ?? d?.total ?? 0).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default Purchase;
