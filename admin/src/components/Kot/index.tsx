import React, { forwardRef } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store/store";
import { format } from "date-fns";
import { CurrencySign } from "@/constants";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";

export type KotOrderItem = {
  id: number | string;
  productName?: string;
  quantity: number;
  unitPrice?: number;
  subtotal?: number;
};

export type KotOrderInfo = {
  orderNumber?: string | number;
  saleType?: string;
  saleDate?: string | Date | null;
  customerName?: string | null;
  customerPhone?: string | null;
  saleNote?: string | null;
  deliveryAddress?: string | null;
  /** @deprecated legacy restaurant fields */
  orderType?: string;
  orderStartTime?: string | Date | null;
  table?: { id?: number; tableNo?: string; name?: string } | null;
  createdBy?: { name?: string; table?: { name?: string } } | null;
  takeAwayName?: string | null;
};

export interface KotData {
  kotNumber?: string | number;
  order?: KotOrderInfo | null;
  orderItems?: KotOrderItem[];
  totalAmount?: number;
}

interface KotProps {
  data: KotData;
  className?: string;
}

function formatSaleType(value?: string) {
  if (!value) return "In-Store";
  if (value === "in_store") return "In-Store";
  if (value === "pickup") return "Pickup";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatMoney(value?: number | string | null) {
  const num = Number(value) || 0;
  return `${CurrencySign} ${formatNepaliCurrency(num)}`;
}

const Kot = forwardRef<HTMLDivElement, KotProps>(({ data, className }, ref) => {
  const items = Array.isArray(data?.orderItems) ? data.orderItems : [];
  const printedBy = useSelector((s: RootState) => s.auth.username);
  const order = data?.order;

  const lineItems = items.map((item) => {
    const qty = Number(item.quantity) || 0;
    const unit = Number(item.unitPrice ?? 0);
    const lineTotal =
      Number(item.subtotal) > 0 ? Number(item.subtotal) : unit * qty;
    return { ...item, qty, unit, lineTotal };
  });

  const totalQty = lineItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const grandTotal =
    Number(data?.totalAmount) > 0 ? Number(data.totalAmount) : subtotal;

  const saleRef =
    order?.orderNumber || data?.kotNumber || "-";
  const saleDate = order?.saleDate || order?.orderStartTime;
  const customerName =
    order?.customerName?.trim() ||
    order?.takeAwayName?.trim() ||
    "Walk-in Customer";

  return (
    <div
      ref={ref}
      id="kot-print"
      className={`p-5 h-fit kot-print ${className ?? ""}`}
    >
      <div className="text-center kot-title text-[20px] font-bold tracking-wide mb-1">
        Sales Order
      </div>
      <div className="text-center text-[12px] text-gray-600 mb-3">
        {saleRef}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[12px] text-gray-800">
        <div>
          <span className="font-semibold">Sale Type:</span>{" "}
          {formatSaleType(order?.saleType || order?.orderType)}
        </div>
        <div className="text-right">
          <span className="font-semibold">Date:</span>{" "}
          {saleDate
            ? format(new Date(saleDate), "dd LLL yyyy hh:mm a")
            : format(new Date(), "dd LLL yyyy hh:mm a")}
        </div>
        <div className="col-span-2">
          <span className="font-semibold">Customer:</span> {customerName}
        </div>
        {order?.customerPhone ? (
          <div className="col-span-2">
            <span className="font-semibold">Phone:</span> {order.customerPhone}
          </div>
        ) : null}
        {order?.deliveryAddress ? (
          <div className="col-span-2">
            <span className="font-semibold">Address:</span>{" "}
            {order.deliveryAddress}
          </div>
        ) : null}
        {order?.saleNote ? (
          <div className="col-span-2">
            <span className="font-semibold">Note:</span> {order.saleNote}
          </div>
        ) : null}
      </div>

      <div className="my-3 border-t border-dashed border-gray-400 divider-dashed" />

      <div className="grid grid-cols-12 text-[11px] font-semibold gap-1">
        <div className="col-span-1">S.N</div>
        <div className="col-span-5">Product</div>
        <div className="col-span-2 text-right">Qty</div>
        <div className="col-span-2 text-right">Price</div>
        <div className="col-span-2 text-right">Amount</div>
      </div>

      <div className="my-2 border-t border-dashed border-gray-300 divider-dashed" />

      <div className="space-y-2 text-[12px]">
        {lineItems.map((item, index) => (
          <div key={String(item.id)} className="grid grid-cols-12 gap-1">
            <div className="col-span-1">{index + 1}.</div>
            <div className="col-span-5 pr-1 break-words">
              {item.productName || "-"}
            </div>
            <div className="col-span-2 text-right">{item.qty}</div>
            <div className="col-span-2 text-right">
              {formatMoney(item.unit)}
            </div>
            <div className="col-span-2 text-right font-medium">
              {formatMoney(item.lineTotal)}
            </div>
          </div>
        ))}
      </div>

      <div className="my-3 border-t border-dashed border-gray-400 divider-dashed" />

      <div className="space-y-1 text-[12px]">
        <div className="flex justify-between">
          <span>Items / Qty</span>
          <span>
            {lineItems.length} / {totalQty}
          </span>
        </div>
        <div className="flex justify-between font-bold text-[14px]">
          <span>Total</span>
          <span>{formatMoney(grandTotal)}</span>
        </div>
      </div>

      <div className="mt-4 text-[11px] text-gray-700">
        <p>Printed By: {printedBy || order?.createdBy?.name || "-"}</p>
        <p>Printed At: {format(new Date(), "dd LLL yyyy hh:mm a")}</p>
      </div>

      <div className="text-center mt-5 text-gray-700 text-[12px]">
        Thank you for shopping with us!
      </div>
    </div>
  );
});

Kot.displayName = "Kot";

export default Kot;
