import React, { forwardRef } from "react";
import { useGetApiQuery } from "@/redux/services/crudApi";
import { format } from "date-fns";
import { Printer } from "lucide-react";
import { buildAssetUrl } from "@/utils/buildAssetUrl";

interface OrderItem {
  id: string | number;
  productName: string;
  quantity: number;
  productPrice: number;
  subtotal: number;
  addons?: Array<{
    id: string | number;
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}

interface OrderSummaryData {
  orderNumber?: string;
  tableNo?: string | number | null;
  orderType?: string;
  deliveryAddress?: string;
  orderNote?: string;
  items: OrderItem[];
  totalAmount: number;
  discount?: number;
}

export type BillItem = {
  id: number | string;
  name: string;
  quantity: number;
  price: number;
  description?: string;
};

export type CustomerInfo = {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
};

interface BillProps {
  orderId: number | null;
  isOpen: boolean;
  onClose: () => void;
  data: OrderSummaryData;
  onCompletePayment: () => void;
  onPrintBill?: () => void;
  invoiceNumber?: string | number;
  invoiceDate?: Date | string;
  customerInfo?: CustomerInfo;
  className?: string;
}

const Bill = forwardRef<HTMLDivElement, BillProps>(
  (
    {
      orderId,
      isOpen,
      onClose,
      onCompletePayment,
      onPrintBill,
      customerInfo,
      className,
      data: orderData,
    },
    ref,
  ) => {
    if (!isOpen) return null;
    // Fetch company settings
    const { data: settingResp } = useGetApiQuery({ url: "company-setting/" });

    const companyname = (settingResp as any)?.data?.brand_name ?? "";
    const footerDesc = (settingResp as any)?.data?.footer_desc ?? "";
    const companyAddress = (settingResp as any)?.data?.address ?? "";
    const panNumber = (settingResp as any)?.data?.pan_vat_number ?? "";
    const brandingImage = buildAssetUrl(
      (settingResp as any)?.data?.brandingImage,
    );

    return (
      <div
        className={`max-w-[800px] w-[95vw] max-h-[90vh] overflow-y-auto mx-auto bg-white p-6 fixed z-[50] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-gray-200 shadow-lg rounded-lg !mt-0 ${className ?? ""}`}
      >
        {/* Action Buttons */}
        <div className="flex justify-between items-center mb-4 no-print">
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-800 flex items-center gap-1 text-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back
          </button>

          <button
            onClick={() => onPrintBill && onPrintBill()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 text-sm"
          >
            <Printer size={16} />
            Print Bill
          </button>
        </div>

        {/* Header */}
        <div ref={ref} id="bill-print">
          <div className="flex flex-col gap-1">
            {brandingImage ? (
              <img
                src={brandingImage}
                alt={companyname}
                className="mx-auto mb-2 h-14 w-auto max-w-[200px] object-contain"
              />
            ) : null}
            <h2 className="text-[18px] font-bold text-center">{companyname}</h2>
            {companyAddress && (
              <h3 className="text-[12px] font-normal text-center">
                {companyAddress}
              </h3>
            )}
            {/* <p className="mb-2">PAN no: {panNumber || "123456"} </p> */}
          </div>

          <div className="flex justify-between text-sm my-2">
            <p>Order No: {orderId ?? "N/A"}</p>
            <p>Date: {format(new Date(), "Pp")}</p>
          </div>
          <div className="flex flex-col gap-1 justify-center items-center">
            <h1 className="text-[20px] font-bold">Sales Invoice</h1>
          </div>

          {/* Customer Name Only */}
          {customerInfo?.name && (
            <div className="my-3 space-y-2">
              <div className="flex items-center">
                <span className="font-medium w-16">Name:</span>
                <div className="flex-1 border-b-2 border-dotted border-gray-400 min-h-[22px]">
                  <h3 className="text-left text-sm font-medium">
                    {customerInfo.name}
                  </h3>
                </div>
              </div>
              {customerInfo.phone ? (
                <div className="flex items-center">
                  <span className="font-medium w-16">Phone:</span>
                  <div className="flex-1 border-b-2 border-dotted border-gray-400 min-h-[22px]">
                    <h3 className="text-left text-sm font-medium">
                      {customerInfo.phone}
                    </h3>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <p className="text-[12px] text-left font-semibold">Order Items</p>
          <div className="border border-black overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="w-12 py-2 px-2 font-medium text-black border-b border-r border-black text-center">
                    S.N.
                  </th>
                  <th className="text-left py-2 px-4 font-medium text-black border-b border-r border-black">
                    Particulars
                  </th>
                  <th className="w-16 py-2 px-2 font-medium text-black border-b border-r border-black text-center">
                    Qty
                  </th>
                  <th className="text-right py-2 px-4 font-medium text-black border-b border-r border-black">
                    Rate
                  </th>
                  <th className="text-right py-2 px-4 font-medium text-black border-b border-black">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {orderData?.items?.map((item: any, index: number) => {
                  const addons = item.addons ?? [];
                  const hasAddons = addons.length > 0;
                  const productAmount = (
                    Number(item.productPrice) * Number(item.quantity)
                  ).toFixed(2);

                  return (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-gray-50">
                        <td className="py-2 px-2 border-b border-r border-black text-center">
                          {index + 1}
                        </td>
                        <td className="py-2 px-4 border-b border-r border-black text-left">
                          <p className="font-medium">{item.productName}</p>
                          {item.productDescription ? (
                            <p className="text-xs text-gray-500">
                              {item.productDescription}
                            </p>
                          ) : null}
                        </td>
                        <td className="py-2 px-2 border-b border-r border-black text-center">
                          {item.quantity}
                        </td>
                        <td className="text-right py-2 px-4 border-b border-r border-black">
                          {Number(item.productPrice).toFixed(2)}
                        </td>
                        <td className="text-right py-2 px-4 border-b border-black">
                          {productAmount}
                        </td>
                      </tr>
                      {hasAddons
                        ? addons.map((addon: any) => {
                            const addonQty = Number(addon.quantity || 0);
                            const addonRate = Number(addon.price || 0);
                            const addonAmount = Number(
                              addon.subtotal ?? addonRate * addonQty,
                            );
                            return (
                              <tr
                                key={`${item.id}-addon-${addon.id}`}
                                className="hover:bg-gray-50"
                              >
                                <td className="py-1.5 px-2 border-b border-r border-black text-center text-gray-500">
                                  {/* sub-line of the parent item */}
                                </td>
                                <td className="py-1.5 px-4 border-b border-r border-black text-left text-xs text-gray-700">
                                  + {addon.name}
                                </td>
                                <td className="py-1.5 px-2 border-b border-r border-black text-center text-xs">
                                  {addonQty}
                                </td>
                                <td className="text-right py-1.5 px-4 border-b border-r border-black text-xs">
                                  {addonRate.toFixed(2)}
                                </td>
                                <td className="text-right py-1.5 px-4 border-b border-black text-xs">
                                  {addonAmount.toFixed(2)}
                                </td>
                              </tr>
                            );
                          })
                        : null}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-4 space-y-1 text-sm">
            {(() => {
              const subtotal = Number(orderData?.totalAmount ?? 0);
              const discount = Number(orderData?.discount ?? 0);
              const grandTotal = Math.max(0, subtotal - discount);
              return (
                <>
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount:</span>
                <span>-{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t-2 border-black pt-2 mt-2">
              <span>Total:</span>
              <span>Rs. {grandTotal.toFixed(2)}</span>
            </div>
                </>
              );
            })()}
          </div>

          <div className="mt-4 flex flex-col items-center gap-2">
            <p className="text-center text-xs text-gray-500">
              {footerDesc || ""}
            </p>
          </div>
        </div>
      </div>
    );
  },
);

export default Bill;
