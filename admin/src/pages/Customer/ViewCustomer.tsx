import PageTitle from "@/components/PageTitle";
import { CurrencySign, IMAGE_BASE_URL } from "@/constants";
import { formatPaymentStatus } from "@/utils/formatPaymentStatus";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { SetStateAction, useState } from "react";
import userImage from "@/assets/user_image.jpeg";
import moment from "moment";
import { CalendarClock, Mail, Phone, Star, User } from "lucide-react";

type ViewCustomerProps = {
  id: number | null;
  isOpen: boolean;
  setIsOpen: React.Dispatch<SetStateAction<boolean>>;
};

type OrderLineItem = {
  name: string;
  quantity: number | string;
};

const isBlankName = (value: unknown) => {
  if (value == null) return true;
  const text = String(value).trim();
  return (
    !text ||
    text === "—" ||
    text === "-" ||
    text.toLowerCase() === "null" ||
    text.toLowerCase() === "undefined"
  );
};

const getItemName = (item: any): string | null => {
  const candidates = [
    item?.product?.name,
    item?.product?.title,
    item?.openItem?.name,
    item?.productVariant?.name,
    item?.variant?.name,
    item?.itemName,
    item?.productName,
    item?.title,
    item?.name,
    item?.product?.productCode,
  ];

  for (const candidate of candidates) {
    if (!isBlankName(candidate)) return String(candidate).trim();
  }
  return null;
};

const getOrderLineItems = (order: any): OrderLineItem[] => {
  const items = order?.orderItems || order?.items;

  if (Array.isArray(items) && items.length > 0) {
    const lineItems = items
      .filter((item: any) => !item?.isAddon)
      .map((item: any) => {
        const name = getItemName(item);
        if (!name) return null;
        return {
          name,
          quantity: item?.quantity ?? 1,
        };
      })
      .filter(Boolean) as OrderLineItem[];

    if (lineItems.length > 0) return lineItems;
  }

  const fallbackCandidates = [
    order?.productName,
    order?.product?.name,
    order?.orderNumber ? `Sale ${order.orderNumber}` : null,
  ];

  for (const candidate of fallbackCandidates) {
    if (!isBlankName(candidate)) {
      return [{ name: String(candidate).trim(), quantity: order?.quantity ?? 1 }];
    }
  }

  return [];
};

const formatCustomerName = (data: {
  firstName?: string | null;
  lastName?: string | null;
}) =>
  [data.firstName, data.lastName]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(
      (part) =>
        part &&
        part.toLowerCase() !== "null" &&
        part.toLowerCase() !== "undefined",
    )
    .join(" ") || "—";

const paymentStatusClass = (name: string) => {
  const status = (name || "").toLowerCase();
  let className =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize";
  if (status === "pending") className += " bg-amber-100 text-amber-800";
  else if (status === "paid") className += " bg-emerald-100 text-emerald-800";
  else if (status === "failed") className += " bg-red-100 text-red-800";
  else if (status === "partially_paid")
    className += " bg-sky-100 text-sky-800";
  else className += " bg-gray-100 text-gray-700";
  return className;
};

const formatMoney = (amount: unknown) => {
  if (amount == null || amount === "") return "—";
  const value = Number(amount);
  if (Number.isNaN(value)) return "—";
  return `${CurrencySign}${value.toFixed(2)}`;
};

export default function ViewCustomer({ id }: ViewCustomerProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data: customerData, isSuccess: success } = useGetApiQuery(
    { url: `customer-auth/${id}` },
    {
      skip: id === null || id === undefined,
    },
  );

  const orders =
    success && Array.isArray(customerData?.data?.orders)
      ? ((statusFilter === "all"
          ? customerData.data.orders
          : customerData.data.orders.filter(
              (o: any) =>
                (o?.paymentStatus || "").toLowerCase() === statusFilter,
            )) as any[])
      : [];

  const customer = customerData?.data;
  const avatarSrc =
    customer?.imageUrl != null
      ? `${IMAGE_BASE_URL}${customer.imageUrl}`
      : userImage;
  const phone =
    [customer?.mobilePrefix, customer?.mobileNo].filter(Boolean).join(" ") ||
    "—";

  return (
    <div className="w-full min-w-0 max-w-full pb-4 pt-2 sm:pt-4">
      <PageTitle
        className="rounded-lg border border-primaryColor/20 bg-primaryColor px-3 py-2 text-base text-white sm:text-lg"
        title="Customer Details"
      />

      {success && customer && (
        <div className="mt-4 w-full min-w-0 space-y-4">
          {/* Profile */}
          <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="h-1 w-full bg-primaryColor" />
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-6 sm:p-5">
              <div className="flex shrink-0 justify-center sm:justify-start">
                <div className="h-20 w-20 overflow-hidden rounded-full ring-4 ring-gray-100 shadow-md sm:h-24 sm:w-24">
                  <img
                    src={avatarSrc}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-3 flex items-center gap-2">
                  <User
                    className="h-5 w-5 shrink-0 text-primaryColor"
                    aria-hidden="true"
                  />
                  <h3 className="break-words text-xl font-bold leading-tight tracking-tight text-gray-900 sm:text-2xl">
                    {formatCustomerName(customer)}
                  </h3>
                </div>

                <dl className="space-y-2 sm:hidden">
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </dt>
                    <dd className="mt-0.5 break-all text-sm text-gray-900">
                      {customer.email || "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Phone className="h-3.5 w-3.5" />
                      Phone
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-gray-900">
                      {phone}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Star className="h-3.5 w-3.5" />
                      Loyalty points
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-gray-900">
                      {customer.loyaltyPoints ?? 0}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Created
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-gray-900">
                      {customer.createdAt
                        ? moment(customer.createdAt).format(
                            "MMM DD, YYYY h:mm a",
                          )
                        : "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Updated
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-gray-900">
                      {customer.updatedAt
                        ? moment(customer.updatedAt).format(
                            "MMM DD, YYYY h:mm a",
                          )
                        : "—"}
                    </dd>
                  </div>
                </dl>

                <div className="hidden sm:block">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primaryColor" />
                      <span className="min-w-0 truncate">
                        <span className="text-gray-500">Email:</span>{" "}
                        {customer.email || "—"}
                      </span>
                    </span>
                    <span className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                      <span className="min-w-0 truncate">
                        <span className="text-gray-500">Phone:</span> {phone}
                      </span>
                    </span>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-pink-500" />
                      <span className="text-gray-500">Loyalty:</span>{" "}
                      {customer.loyaltyPoints ?? 0}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1">
                      Created:{" "}
                      {moment(customer.createdAt).format("MMM DD, YYYY h:mm a")}
                    </span>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1">
                      Updated:{" "}
                      {moment(customer.updatedAt).format("MMM DD, YYYY h:mm a")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full min-w-0 rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                  Order Summary
                </h3>
                <p className="mt-0.5 text-sm text-gray-500">
                  {orders.length} order{orders.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                <label
                  htmlFor="payment-status-filter"
                  className="shrink-0 text-sm text-gray-600"
                >
                  Payment status
                </label>
                <select
                  id="payment-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-primaryColor sm:w-auto sm:text-sm"
                >
                  <option value="all">All</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            {orders.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                No orders found for this filter
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.map((order: any, index: number) => {
                  const lineItems = getOrderLineItems(order);
                  const saleTimestamp = order?.saleDate || order?.createdAt;
                  const paymentMethodLabel = Array.isArray(order?.paymentMethods)
                    ? order.paymentMethods.filter(Boolean).join(", ")
                    : order?.paymentMethod || "—";
                  const orderLabel = order?.orderNumber || order?.id || index + 1;

                  return (
                    <article
                      key={order?.id ?? `${orderLabel}-${index}`}
                      className="overflow-hidden rounded-xl border border-gray-200"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50 px-3 py-2.5 sm:px-4">
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Order #{orderLabel}
                          </p>
                          <p className="text-sm text-gray-600">
                            {saleTimestamp
                              ? moment(saleTimestamp).format(
                                  "MMM D, YYYY · h:mm a",
                                )
                              : "Date unavailable"}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={paymentStatusClass(order?.paymentStatus)}
                          >
                            {formatPaymentStatus(order?.paymentStatus)}
                          </span>
                          <span className="text-sm font-semibold text-gray-900">
                            {formatMoney(order?.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="px-3 py-3 sm:px-4">
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                          Items
                          {lineItems.length > 0
                            ? ` (${lineItems.length})`
                            : ""}
                        </p>
                        {lineItems.length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No product details available
                          </p>
                        ) : (
                          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
                            {lineItems.map((item, itemIndex) => (
                              <li
                                key={`${order?.id}-item-${itemIndex}`}
                                className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
                              >
                                <span className="min-w-0 break-words font-medium text-gray-800">
                                  {item.name}
                                </span>
                                <span className="shrink-0 tabular-nums text-gray-600">
                                  Qty {item.quantity}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span>
                            Payment method:{" "}
                            <span className="text-gray-700">
                              {paymentMethodLabel || "—"}
                            </span>
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
