import Loader from "@/components/Loader";
import PageTitle from "@/components/PageTitle";
import { CurrencySign } from "@/constants";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { formatPaymentStatus } from "@/utils/formatPaymentStatus";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { format } from "date-fns";
import { SetStateAction } from "react";

type OrderItem = {
  id: string | number;
  product?: {
    name: string;
    mediaArr?: Array<{ imageUrl: string }>;
  };
  openItem?: {
    name: string;
    mediaArr?: Array<{ imageUrl: string }>;
  };
  quantity: number;
  price: string;
  subtotal: string;
  discount: number;
  status: string;
  department?: { name: string };
  specialInstructions?: string;
  addons?: Array<{
    addon?: { name: string };
    price: string;
    quantity: number;
  }>;
};

type ViewOrderProps = {
  id: number | null;
  isOpen: boolean;
  setIsOpen: React.Dispatch<SetStateAction<boolean>>;
};

function getItemName(item: OrderItem): string {
  return item.product?.name || item.openItem?.name || "Unknown Product";
}

function getItemImageUrl(item: OrderItem): string {
  const path =
    item.product?.mediaArr?.[0]?.imageUrl ||
    item.openItem?.mediaArr?.[0]?.imageUrl;
  return buildAssetUrl(path);
}

function getCustomerName(order: Record<string, unknown>): string {
  const storedName = (order.customerName as string | undefined)?.trim();
  const isPlaceholder =
    !storedName ||
    storedName.toLowerCase() === "walk-in customer" ||
    storedName.toLowerCase() === "customer";

  const customer = order.customer as
    | {
        firstName?: string;
        lastName?: string;
        email?: string;
        mobileNo?: string;
      }
    | undefined;

  if (customer) {
    const fullName = [customer.firstName, customer.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (fullName) return fullName;
    if (!isPlaceholder && storedName) return storedName;
    if (customer.email) return customer.email;
    if (customer.mobileNo) return customer.mobileNo;
  }

  if (!isPlaceholder && storedName) return storedName;

  return "Walk-in Customer";
}

function formatSaleDate(order: Record<string, unknown>): string {
  const raw = (order.saleDate || order.saleCompletedAt) as string | undefined;
  if (!raw) return "—";
  return format(new Date(raw), "PPp");
}

function formatPaymentMethods(methods: unknown): string | null {
  if (!Array.isArray(methods) || methods.length === 0) return null;
  return methods.map((m) => String(m).replace(/_/g, " ")).join(", ");
}

function paymentBadgeClass(status: string, cancelled: boolean): string {
  const base =
    "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize";
  if (cancelled) return `${base} bg-gray-100 text-gray-400`;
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
}

export default function ViewOrder({ id }: ViewOrderProps) {
  const {
    data: orderData,
    isLoading: loading,
    isSuccess: success,
  } = useGetApiQuery(
    { url: `order/${id}` },
    {
      skip: id === null || id === undefined,
    },
  );

  const order = success ? orderData?.data : null;
  const items: OrderItem[] = order?.orderItems ?? [];
  const cancelled = order?.status === "cancelled";
  const total =
    order?.calculatedTotal ??
    order?.totalAmount ??
    order?.payableAmount ??
    0;
  const remainingDue = Math.max(0, Number(order?.payableAmount ?? 0));
  const amountPaid = Math.max(0, Number(total) - remainingDue);
  const isPartiallyPaid = order?.paymentStatus === "partially_paid";
  const paymentMethods = formatPaymentMethods(order?.paymentMethods);

  return (
    <div className="mt-[2rem]">
      <PageTitle title="Sale Details" />

      {loading && <Loader />}

      {success && order && (
        <div className="space-y-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Sale #
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-gray-900">
                  {order.orderNumber || `#${order.id}`}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Customer
                </dt>
                <dd className="mt-0.5 text-sm text-gray-900">
                  {getCustomerName(order)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Sale Date
                </dt>
                <dd className="mt-0.5 text-sm text-gray-900">
                  {formatSaleDate(order)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Payment
                </dt>
                <dd className="mt-0.5">
                  <span
                    className={paymentBadgeClass(
                      order.paymentStatus || "pending",
                      cancelled,
                    )}
                  >
                    {formatPaymentStatus(order.paymentStatus || "pending")}
                  </span>
                  {paymentMethods ? (
                    <span className="ml-2 text-sm capitalize text-gray-600">
                      ({paymentMethods})
                    </span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Status
                </dt>
                <dd className="mt-0.5 text-sm capitalize text-gray-900">
                  {order.status || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Grand Total
                </dt>
                <dd className="mt-0.5 text-lg font-semibold tabular-nums text-gray-900">
                  {CurrencySign}{" "}
                  {formatNepaliCurrency(Number(total))}
                </dd>
              </div>
              {isPartiallyPaid ? (
                <>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Amount Paid
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-emerald-600">
                      {CurrencySign} {formatNepaliCurrency(amountPaid)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Remaining Due
                    </dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums text-amber-600">
                      {CurrencySign} {formatNepaliCurrency(remainingDue)}
                    </dd>
                  </div>
                </>
              ) : null}
            </dl>
            {order.saleNote ? (
              <p className="mt-3 border-t border-gray-200 pt-3 text-sm text-gray-600">
                <span className="font-medium">Note:</span> {order.saleNote}
              </p>
            ) : null}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Items ({items.length})
            </h3>

            {items.length === 0 ? (
              <p className="text-sm text-gray-500">No items in this sale.</p>
            ) : (
              items.map((item) => {
                const imageUrl = getItemImageUrl(item);
                return (
                  <div
                    key={item.id}
                    className="mb-4 flex gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="h-24 w-24 shrink-0">
                      <img
                        src={imageUrl || DishPlaceHolder}
                        alt={getItemName(item)}
                        className="h-full w-full rounded-md object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DishPlaceHolder;
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-lg font-semibold text-gray-800">
                        {getItemName(item)}
                      </h4>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-gray-600">
                        <p>
                          <span className="font-medium">Quantity:</span>{" "}
                          {item.quantity}
                        </p>
                        <p>
                          <span className="font-medium">Price:</span>{" "}
                          {CurrencySign}
                          {parseFloat(item.price).toFixed(2)}
                        </p>
                        <p>
                          <span className="font-medium">Subtotal:</span>{" "}
                          {CurrencySign}
                          {parseFloat(item.subtotal).toFixed(2)}
                        </p>
                        {item.discount > 0 ? (
                          <p className="text-green-600">
                            <span className="font-medium">Discount:</span>{" "}
                            {CurrencySign}
                            {parseFloat(String(item.discount)).toFixed(2)}
                          </p>
                        ) : null}
                        {item.department ? (
                          <p>
                            <span className="font-medium">Department:</span>{" "}
                            {item.department.name}
                          </p>
                        ) : null}
                      </div>
                      {item.specialInstructions ? (
                        <p className="mt-2 text-sm text-gray-600">
                          <span className="font-medium">Instructions:</span>{" "}
                          {item.specialInstructions}
                        </p>
                      ) : null}
                      {item.addons && item.addons.length > 0 ? (
                        <div className="mt-3 border-l-2 border-gray-200 pl-4">
                          <p className="mb-1 text-sm font-medium text-gray-600">
                            Addons:
                          </p>
                          <div className="space-y-1">
                            {item.addons.map((addonItem, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 text-sm"
                              >
                                <span className="text-gray-500">+</span>
                                <span>{addonItem?.addon?.name}</span>
                                <span className="text-gray-500">
                                  ({CurrencySign}
                                  {parseFloat(addonItem?.price).toFixed(2)} ×{" "}
                                  {addonItem?.quantity})
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
