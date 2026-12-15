import { DeleteButton, DeleteConfirmModal } from "@/components/DeleteModal";
import Drawer from "@/components/Drawer";
import Table from "@/components/Table";
import usePagination from "@/hooks/usePagination";
import { useDeleteApiMutation, useGetApiQuery } from "@/redux/services/crudApi";
import { buildQueryString } from "@/utils/generalHelper";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";
import { CurrencySign } from "@/constants";
import { ORDER_URL } from "@/constants/apiUrlConstants";
import { ORDER_ADD_ROUTE, ORDER_LIST_ROUTE } from "@/routes/routeNames";
import { buildCheckoutUrl } from "@/utils/checkoutNavigation";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye } from "react-icons/fa";
import ViewOrder from "../ViewOrder";
import OrderFilter from "./OrderFilter";
import useDebounce from "@/hooks/useDebounce";
import { formatPaymentStatus } from "@/utils/formatPaymentStatus";

type SaleRow = {
  id: number;
  orderNumber?: string;
  customerName?: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    mobileNo?: string;
  };
  saleDate?: string;
  orderStartTime?: string;
  paymentStatus: string;
  paymentMethods?: string[] | null;
  status: string;
  tableId?: number | null;
  totalAmount: number | string;
};

const isCreditSale = (row: SaleRow) =>
  Array.isArray(row.paymentMethods) &&
  row.paymentMethods.some((method) => String(method).toLowerCase() === "credit");

export default function OrderList() {
  const navigate = useNavigate();
  const { query, handlePagination } = usePagination({ limit: 10, page: 1 });

  const [queryStringOptions, setQueryStringOptions] = useState({
    start: "",
    end: "",
    paymentStatus: "",
    status: "",
    q: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 350);

  useEffect(() => {
    const term = debouncedSearch.trim();
    setQueryStringOptions((prev) => {
      if (term) {
        return { ...prev, q: term, start: "", end: "" };
      }
      const todayDate = format(new Date(), "yyyy-MM-dd");
      return { ...prev, q: "", start: todayDate, end: todayDate };
    });
  }, [debouncedSearch]);

  const url = buildQueryString("order/list", {
    page: query.page,
    limit: query.limit,
    search: queryStringOptions,
  });

  const {
    data: allOrders,
    isSuccess: success,
    refetch,
  } = useGetApiQuery({ url });

  useEffect(() => {
    const interval = setInterval(refetch, 30000);
    return () => clearInterval(interval);
  }, [refetch]);

  useEffect(() => {
    handlePagination({ page: 1 });
  }, [
    queryStringOptions.start,
    queryStringOptions.end,
    queryStringOptions.paymentStatus,
    queryStringOptions.q,
  ]);

  const [deleteOrder] = useDeleteApiMutation();
  const [orderId, setOrderId] = useState<number | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [openDelete, setOpenDelete] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const handleViewOrder = (id: number) => {
    setOrderId(id);
    setOpen(true);
  };

  async function handlePermanentDelete() {
    if (!deleteId) return;
    try {
      const response = await deleteOrder(`${ORDER_URL}${deleteId}`).unwrap();
      handleResponse({
        res: response,
        onSuccess: () => refetch(),
      });
    } catch (error) {
      handleError({ error });
    } finally {
      setOpenDelete(false);
      setDeleteId(null);
    }
  }

  const canPermanentlyDelete = (row: SaleRow) => {
    if (row.status === "cancelled") return true;
    if (row.status === "pending" && row.paymentStatus === "pending") {
      return true;
    }
    return false;
  };

  const canPay = (row: SaleRow) =>
    (row.paymentStatus === "pending" ||
      row.paymentStatus === "partially_paid") &&
    row.status !== "cancelled";

  const handlePay = (row: SaleRow) => {
    navigate(
      buildCheckoutUrl({
        orderId: row.id,
        tableId: row.tableId ?? 0,
        returnTo: ORDER_LIST_ROUTE,
      }),
    );
  };

  const pagination = {
    page: allOrders?.data?.page ?? 1,
    limit: allOrders?.data?.limit ?? 10,
    total: allOrders?.data?.total ?? 0,
    totalPages: allOrders?.data?.totalPages ?? 0,
  };

  const tableHeader = [
    "Sale #",
    "Customer",
    "Sale Date",
    "Amount",
    "Payment",
    "Actions",
  ];

  const formatSaleDate = (row: SaleRow) => {
    const raw = row.saleDate || row.orderStartTime;
    if (!raw) return "—";
    return format(new Date(raw), "PPp");
  };

  const formatCustomer = (row: SaleRow) => {
    const storedName = row.customerName?.trim();
    const isPlaceholder =
      !storedName ||
      storedName.toLowerCase() === "walk-in customer" ||
      storedName.toLowerCase() === "customer";

    if (!isPlaceholder) return storedName;

    const customer = row.customer;
    if (customer) {
      const fullName = [customer.firstName, customer.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();
      if (fullName) return fullName;
      if (customer.email) return customer.email;
      if (customer.mobileNo) return customer.mobileNo;
    }

    return "Walk-in Customer";
  };

  const cellClass = (cancelled: boolean) =>
    cancelled ? "line-through text-gray-400" : "";

  const paymentBadge = (
    status: string,
    cancelled: boolean,
    onCredit = false,
  ) => {
    const base = "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize";
    if (cancelled) return `${base} bg-gray-100 text-gray-400 line-through`;
    if (onCredit && (status === "pending" || status === "partially_paid")) {
      return `${base} bg-violet-50 text-violet-700 ring-1 ring-violet-600/10`;
    }
    switch (status) {
      case "paid":
        return `${base} bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10`;
      case "pending":
        return `${base} bg-amber-50 text-amber-700 ring-1 ring-amber-600/10`;
      case "partially_paid":
        return `${base} bg-sky-50 text-sky-700 ring-1 ring-sky-600/10`;
      case "failed":
        return `${base} bg-red-50 text-red-700 ring-1 ring-red-600/10`;
      default:
        return `${base} bg-gray-100 text-gray-600`;
    }
  };

  const paymentLabel = (row: SaleRow) => {
    if (
      isCreditSale(row) &&
      (row.paymentStatus === "pending" ||
        row.paymentStatus === "partially_paid")
    ) {
      return row.paymentStatus === "partially_paid"
        ? "Credit (partial)"
        : "On credit";
    }
    return formatPaymentStatus(row.paymentStatus);
  };

  const tableData =
    success && allOrders?.data?.data
      ? allOrders.data.data.map((row: SaleRow) => {
          const cancelled = row.status === "cancelled";
          return [
            <span className={cellClass(cancelled)}>
              {row.orderNumber || `#${row.id}`}
            </span>,
            <span className={cellClass(cancelled)}>{formatCustomer(row)}</span>,
            <span className={cellClass(cancelled)}>{formatSaleDate(row)}</span>,
            <span className={`font-medium tabular-nums ${cellClass(cancelled)}`}>
              {CurrencySign} {formatNepaliCurrency(Number(row.totalAmount))}
            </span>,
            <span
              className={paymentBadge(
                row.paymentStatus,
                cancelled,
                isCreditSale(row),
              )}
            >
              {paymentLabel(row)}
            </span>,
            <div
              key={row.id}
              className="mx-auto grid w-fit grid-cols-[3.5rem_2rem_2rem] items-center justify-items-center gap-1.5"
            >
              <span className="inline-flex h-8 w-14 items-center justify-center">
                {canPay(row) ? (
                  <button
                    type="button"
                    onClick={() => handlePay(row)}
                    className="inline-flex h-8 w-full items-center justify-center rounded-lg bg-primaryColor px-3 text-xs font-semibold text-white transition hover:bg-primaryColor/90"
                    aria-label="Pay sale"
                  >
                    Pay
                  </button>
                ) : null}
              </span>
              <button
                type="button"
                onClick={() => handleViewOrder(row.id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0090DD] transition hover:bg-sky-50"
                aria-label="View sale"
              >
                <FaEye size={17} />
              </button>
              <span className="inline-flex h-8 w-8 items-center justify-center">
                {canPermanentlyDelete(row) ? (
                  <DeleteButton onClick={() => {
                      setDeleteId(row.id);
                      setOpenDelete(true);
                    }} />
                ) : null}
              </span>
            </div>,
          ];
        })
      : [];

  return (
    <div className="space-y-4">
      <OrderFilter
        queryStringOptions={queryStringOptions}
        setQueryStringOptions={setQueryStringOptions}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onNewSale={() => navigate(ORDER_ADD_ROUTE)}
      />
      <Table
        headers={tableHeader}
        data={tableData}
        pagination={pagination}
        handlePagination={handlePagination}
      />
      <Drawer isOpen={open} setIsOpen={setOpen} width="w-full lg:w-[50%]">
        <ViewOrder id={orderId} isOpen={open} setIsOpen={setOpen} />
      </Drawer>

      <DeleteConfirmModal
        open={openDelete}
        onOpenChange={setOpenDelete}
        onConfirm={handlePermanentDelete}
      />
    </div>
  );
}
