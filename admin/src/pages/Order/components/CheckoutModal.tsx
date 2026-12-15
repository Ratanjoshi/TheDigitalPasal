import QR_IMAGE from "@/assets/qr-code.png";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import Bill from "@/components/Bill";
import { CurrencySign } from "@/constants";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { ACCOUNT_URL, ORDER_URL } from "@/constants/apiUrlConstants";
import { useGetApiQuery, useDeleteApiMutation } from "@/redux/services/crudApi";
import {
  PaymentIntentData,
  useCancelQrPaymentMutation,
  useInitiateQrPaymentMutation,
  useLazyGetQrPaymentStatusQuery,
} from "@/redux/services/payment";
import {
  useCheckoutOrderMutation,
  useUpdateOrderStatusMutation,
} from "@/redux/services/orders";
import { buildQueryString } from "@/utils/generalHelper";
import {
  amountsMatchWithinEpsilon,
  buildSequentialSplitBodies,
  buildSplitCheckoutBody,
  isCheckoutTypeValidationError,
  resolvePositiveId,
  roundMoney,
  sanitizeSplitPayments,
} from "@/utils/checkoutPayload";
import { isNepalPayAccount } from "@/utils/paymentAccount";
import { playCoinSuccessSound } from "@/utils/posSounds";
import { useGetActiveIntegrationAccountsQuery } from "@/redux/services/paymentIntegration";
import { handleError, handleResponse } from "@/utils/responseHandler";
import { IoMdArrowRoundBack } from "react-icons/io";
import { Banknote, CalendarClock, Printer, QrCode, Split } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import styles from "./CheckoutModal.module.css";
import DynamicQrDisplay from "./DynamicQrDisplay";
import SplitPayment from "./SplitPayment";
import CheckoutCustomerPicker, {
  type CheckoutCustomer,
} from "./CheckoutCustomerPicker";

const getCheckoutItemLineTotal = (it: any) => {
  if (it.totalWithAddons !== undefined && it.totalWithAddons !== null) {
    return Number(it.totalWithAddons);
  }
  return (
    Number(it.subtotal ?? 0) +
    (Array.isArray(it.addons)
      ? it.addons.reduce(
          (s: number, a: any) => s + (Number(a.subtotal) || 0),
          0,
        )
      : 0)
  );
};

const getItemListLineTotal = (it: any) =>
  Number(
    it.listLineTotal ??
      it.catalogLineTotal ??
      getCheckoutItemLineTotal(it) + Number(it.itemDiscount ?? 0),
  );

const getCheckoutItemImageUrl = (parent: any) => {
  const path =
    parent?.product?.mediaArr?.[0]?.imageUrl ||
    parent?.openItem?.mediaArr?.[0]?.imageUrl;
  return path ? buildAssetUrl(path) : DishPlaceHolder;
};

/** Items still owed when a sale is partially paid. */
const findDueItemIds = (
  checkoutItems: any[],
  remainingDue: number,
): Set<string> => {
  const active = checkoutItems
    .filter((it) => it.status !== "completed" && it.status !== "cancelled")
    .map((it) => ({
      id: String(it.id),
      total: getCheckoutItemLineTotal(it),
    }));

  const target = Math.round(remainingDue * 100);
  if (target <= 0 || active.length === 0) return new Set();

  const n = active.length;
  const totals = active.map((it) => Math.round(it.total * 100));

  const backtrack = (
    index: number,
    sum: number,
    picked: number[],
  ): number[] | null => {
    if (sum === target) return picked;
    if (sum > target || index >= n) return null;
    const withItem = backtrack(index + 1, sum + totals[index], [
      ...picked,
      index,
    ]);
    if (withItem) return withItem;
    return backtrack(index + 1, sum, picked);
  };

  const solution = backtrack(0, 0, []);
  if (!solution) {
    const single = active.find((it) => Math.round(it.total * 100) === target);
    return single
      ? new Set([single.id])
      : new Set(active.map((it) => it.id));
  }

  return new Set(solution.map((i) => active[i].id));
};

const getItemPaymentState = (
  item: any,
  dueItemIds: Set<string>,
): "paid" | "due" => {
  // Credit / pay-later sales may complete line items before cash is collected.
  // Explicit due ids always win so those lines stay collectible.
  if (dueItemIds?.has(String(item.id))) return "due";
  if (item.status === "completed") return "paid";
  if (!dueItemIds || dueItemIds.size === 0) return "due";
  return "paid";
};

// Define interfaces
interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
  specialInstructions: string;
}

interface Order {
  id: string;
  orderNumber: string;
  orderType: "dineIn" | "takeaway" | "delivery";
  tableId: string | null;
  tableName: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress?: string;
  orderItems: OrderItem[];
  totalAmount: number;
  status: "preparing" | "ready" | "completed";
  orderNote: string;
  estimatedTime: number;
  createdAt: string;
  updatedAt: string;
}

interface Customer {
  id: number | string;
  firstName?: string;
  lastName?: string;
  email?: string;
  mobileNo?: string;
}

interface Table {
  id: number;
  floor: { id: number; floorNo: string };
  tableNo: string;
  name: string | null;
  type: "indoor" | "outdoor" | "vip" | "regular";
  capacity: number;
  status: "available" | "occupied" | "reserved" | "maintenance";
  currentSessionId: string | null;
  sessionStartTime: string | null;
  isActive: boolean;
}

interface PaymentSource {
  id: number;
  name: string;
  accountType: "cash" | "bank" | "wallet";
  supportsDynamicQr: boolean;
}

interface CheckoutProps {
  onClose: () => void;
  onPaymentSuccess?: () => void;
  tableId: number | null;
  orderId: number | null | [number];
  selectedItemIds?: number[];
  /** Remove the sale if checkout closes before any payment (new-sale flow). */
  discardUnpaidOnClose?: boolean;
}

const CHECKOUT_ROUND_EPS = 0.02;

const resolveCheckoutDiscounts = ({
  catalogSubtotal,
  checkoutSubtotal,
  discountMode,
  discountInput,
  discountTouched,
  overrideTotalDiscount,
}: {
  catalogSubtotal: number;
  checkoutSubtotal: number;
  discountMode: "amount" | "percent";
  discountInput: string;
  discountTouched: boolean;
  overrideTotalDiscount?: number | null;
}) => {
  const impliedItemDiscount = Math.max(
    0,
    roundMoney(catalogSubtotal - checkoutSubtotal),
  );
  const raw = parseFloat(discountInput);
  const hasFieldInput =
    discountInput.trim() !== "" && Number.isFinite(raw) && raw > 0;

  let targetTotalDiscount = impliedItemDiscount;
  if (discountTouched && overrideTotalDiscount != null) {
    targetTotalDiscount = Math.min(
      catalogSubtotal,
      roundMoney(overrideTotalDiscount),
    );
  } else if (hasFieldInput && discountTouched) {
    if (discountMode === "percent") {
      targetTotalDiscount =
        catalogSubtotal > 0
          ? Math.min(
              catalogSubtotal,
              roundMoney((catalogSubtotal * Math.min(raw, 100)) / 100),
            )
          : 0;
    } else {
      targetTotalDiscount = Math.min(catalogSubtotal, roundMoney(raw));
    }
  } else if (hasFieldInput && !discountTouched) {
    // Field auto-synced from price edits — don't treat as extra checkout discount.
    targetTotalDiscount = impliedItemDiscount;
  }

  let extraCheckoutDiscount = Math.max(
    0,
    roundMoney(targetTotalDiscount - impliedItemDiscount),
  );
  if (extraCheckoutDiscount <= CHECKOUT_ROUND_EPS) {
    extraCheckoutDiscount = 0;
    targetTotalDiscount = impliedItemDiscount;
  }

  const dueAmount = Math.max(0, roundMoney(checkoutSubtotal - extraCheckoutDiscount));

  return {
    totalDiscount: targetTotalDiscount,
    additionalCheckoutDiscount: extraCheckoutDiscount,
    dueAmount,
  };
};

const Checkout: React.FC<CheckoutProps> = ({
  onClose,
  onPaymentSuccess,
  tableId,
  orderId,
  selectedItemIds,
  discardUnpaidOnClose = false,
}) => {
  const [paymentType, setPaymentType] = useState<
    "cash" | "qr" | "bank" | "split" | "credit"
  >("cash");
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  const [linkedCustomer, setLinkedCustomer] = useState<Customer | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<number | null>(null);
  const [selectedCashId, setSelectedCashId] = useState<number | null>(null);
  const [dynamicIntent, setDynamicIntent] =
    useState<PaymentIntentData | null>(null);
  const [dynamicQrError, setDynamicQrError] = useState<string | null>(null);
  const [tenderAmount, setTenderAmount] = useState<string>("");
  const [discountMode, setDiscountMode] = useState<"amount" | "percent">(
    "amount",
  );
  const [discountInput, setDiscountInput] = useState("");
  const [discountTouched, setDiscountTouched] = useState(false);
  const [overrideTotalDiscount, setOverrideTotalDiscount] = useState<
    number | null
  >(null);
  const [requestAddCustomerKey, setRequestAddCustomerKey] = useState(0);
  const pendingCreditAfterCustomerRef = useRef(false);

  const [checkoutOrderApi] = useCheckoutOrderMutation();
  const [updateOrderStatusApi] = useUpdateOrderStatusMutation();
  const [deleteOrderApi] = useDeleteApiMutation();
  const paymentRecordedRef = useRef(false);
  const isClosingRef = useRef(false);
  const [initiateQrPayment, { isLoading: isInitiatingQr }] =
    useInitiateQrPaymentMutation();
  const [cancelQrPayment] = useCancelQrPaymentMutation();
  const [fetchQrStatus] = useLazyGetQrPaymentStatusQuery();
  const dynamicIntentRef = useRef<PaymentIntentData | null>(null);
  const qrRefreshSeqRef = useRef(0);

  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [splitPaymentData, setSplitPaymentData] = useState<any>(null);

  // Placeholder for Bill ref; print handler defined after data hooks
  const billRef = useRef<HTMLDivElement>(null);

  const orderQueryUrl = useMemo(() => {
    if (Array.isArray(orderId) || orderId == null) return "";
    // Include completed items so paid lines stay visible during partial checkout.
    return `order/${orderId}?itemStatus=pending,preparing,ready,served,completed`;
  }, [orderId]);

  const { data: order, refetch: refetchOrder } = useGetApiQuery(
    { url: orderQueryUrl },
    {
      skip:
        !orderQueryUrl ||
        orderId === null ||
        orderId === undefined ||
        (Array.isArray(orderId) && orderId.length > 1),
      refetchOnMountOrArgChange: true,
    },
  );

  useEffect(() => {
    const data = order?.data;
    if (!data) return;
    setLinkedCustomer(data.customer ?? null);
  }, [order?.data?.id]);

  const resolveCheckoutOrderId = (): number | null => {
    if (Array.isArray(orderId)) {
      return orderId.length === 1 ? Number(orderId[0]) : null;
    }
    return orderId != null ? Number(orderId) : null;
  };

  const persistCustomerOnOrder = async (customer: Customer | null) => {
    const id = resolveCheckoutOrderId();
    if (id == null || Number.isNaN(id)) return;

    const name = customer
      ? [customer.firstName, customer.lastName]
          .map((part) => (typeof part === "string" ? part.trim() : ""))
          .filter(
            (part) =>
              part &&
              part.toLowerCase() !== "null" &&
              part.toLowerCase() !== "undefined",
          )
          .join(" ") || "Customer"
      : "Walk-in Customer";

    try {
      await updateOrderStatusApi({
        id,
        body: {
          customerId: customer?.id != null ? Number(customer.id) : null,
          customerName: name,
          ...(customer?.mobileNo
            ? { customerPhone: String(customer.mobileNo) }
            : {}),
        },
      }).unwrap();
    } catch {
      /* checkout payment still sends customer fields */
    }
  };

  const handleSelectCustomer = (customer: CheckoutCustomer) => {
    setLinkedCustomer(customer as Customer);
    void persistCustomerOnOrder(customer as Customer);
    if (pendingCreditAfterCustomerRef.current) {
      pendingCreditAfterCustomerRef.current = false;
      setPaymentType("credit");
    }
  };

  const handleClearCustomer = () => {
    setLinkedCustomer(null);
    if (paymentType === "credit") {
      setPaymentType("cash");
    }
    void persistCustomerOnOrder(null);
  };

  // When checking out ALL (multiple orderIds), read active orders for the table
  const { data: activeOrdersResp, refetch: refetchActiveOrders } = useGetApiQuery(
    { url: `${ORDER_URL}active-orders/${tableId}` },
    { skip: !Array.isArray(orderId) || !tableId },
  );

  const { data: table } = useGetApiQuery(
    { url: `table/${tableId}` },
    {
      skip: !tableId,
    },
  );

  // Printing setup for Bill (react-to-print)
  const printBill = useReactToPrint({
    contentRef: billRef,
    documentTitle: `Bill-${order?.data?.orderNumber || "Invoice"}`,
    pageStyle: `
      @page {
        size: 80mm auto;
        margin: 5mm 3mm;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #fff !important;
        }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

        /* Ensure only the bill area is printed nicely for 80mm */
        #bill-print {
          width: 80mm !important;
          max-width: 80mm !important;
          margin: 0 auto !important;
          padding: 0 !important;
          background: #fff !important;
        }

        #bill-print h1 { font-size: 14px !important; }
        #bill-print h2 { font-size: 12px !important; }
        #bill-print h3, #bill-print p, #bill-print span { font-size: 10px !important; }

        #bill-print table { width: 100% !important; border-collapse: collapse !important; }
        #bill-print th, #bill-print td { padding: 4px 6px !important; }
        #bill-print th { font-weight: 600 !important; }

        /* Prevent awkward page breaks */
        #bill-print tr { page-break-inside: avoid; }
        #bill-print thead { display: table-header-group; }
        #bill-print tfoot { display: table-footer-group; }

        .no-print { display: none !important; }
      }
    `,
  });

  // Fetch all accounts to populate bank and wallet dropdowns
  const { data: accountsResp } = useGetApiQuery({
    url: buildQueryString("account/list", { page: 1, limit: 100 }),
  });

  const allActiveAccounts: Array<any> = Array.isArray(accountsResp?.data?.data)
    ? accountsResp?.data?.data.filter((a: any) => a?.status === "active")
    : [];
  const primaryAccounts: Array<any> = allActiveAccounts.filter(
    (a: any) => Boolean(a?.isDefault),
  );
  const bankAccounts: Array<any> = primaryAccounts.filter(
    (a: any) => a?.accountType === "bank",
  );
  const cashAccounts: Array<any> = primaryAccounts.filter(
    (a: any) => a?.accountType === "cash",
  );

  // Fetch selected account details to fetch staticQr
  const { data: selectedBankDetail } = useGetApiQuery(
    selectedBankId ? { url: `${ACCOUNT_URL}${selectedBankId}` } : ({} as any),
    { skip: !selectedBankId },
  );
  useEffect(() => {
    if (!selectedCashId && cashAccounts.length > 0) {
      setSelectedCashId(Number(cashAccounts[0].id));
    }
  }, [cashAccounts, selectedCashId]);

  useEffect(() => {
    if (!selectedBankId && bankAccounts.length > 0) {
      setSelectedBankId(Number(bankAccounts[0].id));
    }
  }, [bankAccounts, selectedBankId]);

  const selectedBankAccount = useMemo(
    () => bankAccounts.find((a: any) => Number(a.id) === Number(selectedBankId)) ?? null,
    [bankAccounts, selectedBankId],
  );

  // Accounts linked to an active NepalPay integration drive the dynamic-QR flow.
  // Name-based detection is kept only as a backward-compatible fallback.
  const { data: nepalPayAccountsResp } = useGetActiveIntegrationAccountsQuery();
  const nepalPayAccountIds: number[] = nepalPayAccountsResp?.data || [];
  const isNepalPaySelected = !!selectedBankAccount &&
    (nepalPayAccountIds.includes(selectedBankAccount.id) ||
      isNepalPayAccount(selectedBankAccount));

  const checkoutTableId = tableId ?? 0;
  const isDirectSale =
    !Array.isArray(orderId) &&
    (!tableId || order?.data?.saleType === "in_store");

  const checkoutOrderId = useMemo(() => {
    if (Array.isArray(orderId)) {
      return orderId.length === 1 ? Number(orderId[0]) : null;
    }
    const id = orderId ?? order?.data?.id;
    return id != null ? Number(id) : null;
  }, [orderId, order]);

  // Prefer media array image when present, otherwise fall back to staticQrUrl fields
  const bankQrUrl =
    (selectedBankDetail?.data as any)?.mediaArr?.[0]?.imageUrl ||
    (selectedBankDetail?.data as any)?.bankAccount?.staticQrUrl ||
    (selectedBankDetail?.data as any)?.walletAccount?.staticQrUrl ||
    null;
  const paymentSources = useMemo<PaymentSource[]>(
    () =>
      primaryAccounts
        .filter((a: any) => ["cash", "bank", "wallet"].includes(a?.accountType))
        .map((a: any) => ({
          id: Number(a.id),
          name: String(a.name || "Unnamed account"),
          accountType: a.accountType,
          supportsDynamicQr:
            a.accountType === "bank" &&
            (nepalPayAccountIds.includes(Number(a.id)) || isNepalPayAccount(a)),
        })),
    [primaryAccounts, nepalPayAccountIds],
  );
  const selectedPaymentSource = useMemo(
    () =>
      paymentType === "cash"
        ? paymentSources.find((s) => s.id === selectedCashId) ?? null
        : paymentType === "qr" || paymentType === "bank"
          ? paymentSources.find((s) => s.id === selectedBankId) ?? null
          : null,
    [paymentSources, paymentType, selectedCashId, selectedBankId],
  );
  const canSellOnCredit = linkedCustomer?.id != null;
  const creditCustomerLabel = useMemo(() => {
    if (!linkedCustomer) return "";
    return [linkedCustomer.firstName, linkedCustomer.lastName]
      .map((part) => (typeof part === "string" ? part.trim() : ""))
      .filter(
        (part) =>
          part &&
          part.toLowerCase() !== "null" &&
          part.toLowerCase() !== "undefined",
      )
      .join(" ");
  }, [linkedCustomer]);


  const isPartialPaymentResult = (response: any) => {
    const orders = response?.data?.orders;
    if (Array.isArray(orders) && orders.length > 0) {
      return orders.some((o: any) => o.paymentStatus === "partially_paid");
    }
    return false;
  };

  const resetCheckoutFormState = () => {
    setTenderAmount("");
    setDiscountInput("");
    setDiscountMode("amount");
    setDiscountTouched(false);
    setOverrideTotalDiscount(null);
    setSplitPaymentData(null);
    setShowPreview(false);
    setDynamicIntent(null);
    setDynamicQrError(null);
  };

  const finishCheckoutAfterPayment = async (response: any) => {
    paymentRecordedRef.current = true;
    const stillPartial = isPartialPaymentResult(response);
    const putOnCredit = Boolean(response?.data?.onCredit);

    if (stillPartial) {
      handleResponse({
        res: response,
        successMessage:
          "Partial payment recorded. Pay the remaining balance to complete the sale.",
      });
      resetCheckoutFormState();
      await refetchOrder();
      onPaymentSuccess?.();
      onClose();
      return;
    }

    handleResponse({
      res: response,
      ...(putOnCredit
        ? {
            successMessage:
              "Sale put on customer credit. Collect payment later from Sales.",
          }
        : {}),
    });
    playCoinSuccessSound();
    setIsPaymentSuccess(true);
    setTimeout(() => {
      setIsPaymentSuccess(false);
      onPaymentSuccess?.();
      onClose();
    }, 2000);
  };

  const handleClose = async () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    try {
      const singleOrderId = Array.isArray(orderId) ? null : orderId;
      const unpaidStatus =
        order?.data?.paymentStatus === "pending" || !order?.data?.paymentStatus;

      if (
        discardUnpaidOnClose &&
        !paymentRecordedRef.current &&
        singleOrderId != null &&
        unpaidStatus
      ) {
        try {
          await deleteOrderApi(`${ORDER_URL}${singleOrderId}`).unwrap();
        } catch {
          /* still close — order may already be gone */
        }
      }
    } finally {
      isClosingRef.current = false;
      onClose();
    }
  };

  const buildCustomerCheckoutFields = () => {
    if (linkedCustomer?.id != null) {
      const name = [linkedCustomer.firstName, linkedCustomer.lastName]
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(
          (part) =>
            part &&
            part.toLowerCase() !== "null" &&
            part.toLowerCase() !== "undefined",
        )
        .join(" ");
      return {
        customerId: Number(linkedCustomer.id),
        customerName: name || "Customer",
        ...(linkedCustomer.mobileNo
          ? { customerPhone: String(linkedCustomer.mobileNo) }
          : {}),
      };
    }

    return { customerName: "Walk-in Customer" };
  };

  const handlePayment = async () => {
    try {
      if (isPartiallyPaid && dueAmount <= CHECKOUT_ROUND_EPS) {
        if (!Array.isArray(orderId) && orderId != null) {
          const response = await updateOrderStatusApi({
            id: Number(orderId),
            body: { paymentStatus: "paid" },
          }).unwrap();
          if (response?.success) {
            await finishCheckoutAfterPayment({
              success: true,
              data: { orders: [{ paymentStatus: "paid" }] },
            });
          } else {
            handleResponse({ res: response });
          }
        } else {
          onPaymentSuccess?.();
          onClose();
        }
        return;
      }

      if (paymentType === "cash") {
        const tendered = parseFloat(tenderAmount) || 0;
        if (tendered + CHECKOUT_ROUND_EPS < dueAmount) {
          handleError({
            error: {
              data: {
                message: `Cash received must be at least ${CurrencySign}${dueAmount.toFixed(2)}`,
              },
            },
          });
          return;
        }
        if (tendered > dueAmount + CHECKOUT_ROUND_EPS) {
          handleError({
            error: {
              data: {
                message: `Cash received cannot exceed ${CurrencySign}${dueAmount.toFixed(2)}`,
              },
            },
          });
          return;
        }
      }

      // Expand selected orderItemIds to include child addon item IDs
      const selectedSet = new Set(selectedIds);
      const addonIdsForSelected = (previewData.items || [])
        .filter((it: any) => selectedSet.has(String(it.id)))
        .flatMap((it: any) => (Array.isArray(it.addons) ? it.addons : []))
        .map((a: any) => Number(a.id))
        .filter((n: any) => !isNaN(n));

      // Map UI payment types
      const mapPaymentMethod = (
        t: typeof paymentType,
      ): "cash" | "card" | "online" => {
        if (t === "cash") return "cash";
        if (t === "qr") return "online";
        if (t === "bank") return "card";
        return "cash"; // fallback, split handled separately
      };

      const isSelective = selectedIds.length > 0;
      const isCheckoutAll = Array.isArray(orderId) && selectedIds.length === 0;
      const isTakeaway =
        !Array.isArray(orderId) &&
        (order?.data?.orderType === "takeaway" || isDirectSale);

      const unpaidSelectedIds = selectedIds.filter((id) => {
        const item = items.find((it) => String(it.id) === id);
        return item && getItemPaymentState(item, dueItemIds) === "due";
      });
      const payingSubset =
        (isTakeaway || isDirectSale) &&
        unpaidSelectedIds.length > 0 &&
        unpaidSelectedIds.length < unpaidItemIds.length;

      const currentDueItems = items.filter(
        (it: any) =>
          selectedSet.has(String(it.id)) &&
          getItemPaymentState(it, dueItemIds) === "due",
      );
      const currentSelectedSubtotal = currentDueItems.reduce(
        (sum: number, it: any) => sum + getCheckoutItemLineTotal(it),
        0,
      );
      const currentCatalogSubtotal = currentDueItems.reduce(
        (sum: number, it: any) => sum + getItemListLineTotal(it),
        0,
      );
      const currentCheckoutSubtotal = currentSelectedSubtotal;
      const { additionalCheckoutDiscount: currentAdditionalDiscount } =
        resolveCheckoutDiscounts({
          catalogSubtotal: currentCatalogSubtotal,
          checkoutSubtotal: currentCheckoutSubtotal,
          discountMode,
          discountInput,
          discountTouched,
          overrideTotalDiscount,
        });
      const currentDueAmount = Math.max(
        0,
        roundMoney(currentCheckoutSubtotal - currentAdditionalDiscount),
      );
      const withDiscount = (body: Record<string, unknown>) =>
        currentAdditionalDiscount > 0
          ? {
              ...body,
              discountAmount: Number(currentAdditionalDiscount.toFixed(2)),
            }
          : body;
      const selectedPaymentAccountId =
        paymentType === "cash"
          ? selectedCashId
          : paymentType === "qr" || paymentType === "bank"
            ? selectedBankId
            : null;
      const creditFields =
        paymentType === "credit" ? { cashOrCredit: "credit" as const } : {};

      // Credit / pay-later always settles the whole open sale for the customer.
      if (paymentType === "credit" && payingSubset) {
        handleError({
          error: {
            data: {
              message:
                "Credit / pay later applies to the full amount due. Select all unpaid items, or use cash/QR for a partial payment.",
            },
          },
        });
        return;
      }

      // Selective checkout
      let payload: any;
      if (isSelective && paymentType !== "credit") {
        if (isTakeaway || isDirectSale) {
          if (payingSubset) {
            // Selective item checkout — must not include orderId (Joi schema).
            payload = {
              paymentMethod: mapPaymentMethod(paymentType),
              orderItemIds: unpaidSelectedIds.map(Number),
              ...(selectedPaymentAccountId
                ? {
                    accountId: selectedPaymentAccountId,
                  }
                : {}),
              ...buildCustomerCheckoutFields(),
            };
          } else {
            payload = {
              paymentMethod: mapPaymentMethod(paymentType),
              orderId: Number(orderId),
              ...(selectedPaymentAccountId
                ? {
                    accountId: selectedPaymentAccountId,
                  }
                : {}),
              ...buildCustomerCheckoutFields(),
            };
          }
        } else {
          payload = {
            paymentMethod: mapPaymentMethod(paymentType),
            orderItemIds: [...selectedIds.map(Number), ...addonIdsForSelected],
            ...buildCustomerCheckoutFields(),
          };
        }
      } else if (
        !Array.isArray(orderId) &&
        orderId &&
        (isTakeaway || isDirectSale || paymentType === "credit")
      ) {
        payload = {
          paymentMethod: mapPaymentMethod(paymentType),
          orderId: Number(orderId),
          ...creditFields,
          ...(selectedPaymentAccountId
            ? {
                accountId: selectedPaymentAccountId,
              }
            : {}),
          ...buildCustomerCheckoutFields(),
        };
      }

      // Checkout all:
      if (!isSelective && isCheckoutAll) {
        payload = {
          checkoutAll: true,
          sessionId: table?.data?.sessionId,
          paymentMethod:
            paymentType === "credit"
              ? "cash"
              : mapPaymentMethod(paymentType === "bank" ? "qr" : paymentType),
          cashOrCredit: paymentType === "credit" ? "credit" : "cash",
          ...(selectedPaymentAccountId
            ? { accountId: selectedPaymentAccountId }
            : {}),
          ...buildCustomerCheckoutFields(),
        };
      }

      // Fallback:
      if (!payload && Array.isArray(items) && items.length > 0) {
        payload = {
          paymentMethod: mapPaymentMethod(paymentType),
          orderItemIds: items.map((it: any) => Number(it.id)),
          ...creditFields,
          ...(selectedPaymentAccountId
            ? { accountId: selectedPaymentAccountId }
            : {}),
          ...buildCustomerCheckoutFields(),
        };
      }

      // Fallback for direct in-store sale checkout
      if (!payload && isDirectSale && orderId) {
        payload = {
          paymentMethod: mapPaymentMethod(paymentType),
          orderId: Number(orderId),
          ...creditFields,
          ...(selectedPaymentAccountId
            ? {
                accountId: selectedPaymentAccountId,
              }
            : {}),
          ...buildCustomerCheckoutFields(),
        };
      }

      if (!payload) {
        handleError({
          error: {
            data: { message: "Unable to prepare payment. Select items and try again." },
          },
        });
        return;
      }

      if (paymentType === "credit") {
        if (!linkedCustomer?.id) {
          handleError({
            error: {
              data: {
                message:
                  "Select a registered customer before selling on credit.",
              },
            },
          });
          return;
        }

        payload.paymentMethod = "cash";
        payload.cashOrCredit = "credit";
        delete payload.accountId;
        delete payload.paidAmount;

        const response = await checkoutOrderApi({
          id: checkoutTableId,
          body: withDiscount(payload),
        }).unwrap();

        if (response?.success) {
          await finishCheckoutAfterPayment(response);
        } else {
          handleResponse({ res: response });
        }
        return;
      }

      if (paymentType === "cash") {
        // Forward the tendered amount so a partial payment is recorded as
        // partially_paid instead of fully paid. The backend caps this at the
        // payable, so handing over more than the total (change) still settles
        // the bill in full.
        const tendered = parseFloat(tenderAmount) || 0;
        if (tendered > 0 && !payload.orderItemIds) {
          payload.paidAmount = tendered;
        }

        const response = await checkoutOrderApi({
          id: checkoutTableId,
          body: withDiscount(payload),
        }).unwrap();

        if (response?.success) {
          await finishCheckoutAfterPayment(response);
        } else {
          handleResponse({ res: response });
        }
        return;
      }

      if (paymentType === "qr") {
        if (isNepalPaySelected) {
          if (dynamicIntent?.status === "paid") {
            await finishCheckoutAfterPayment({
              success: true,
              data: { orders: [{ paymentStatus: "paid" }] },
            });
            return;
          }
          handleError({
            error: {
              data: {
                message:
                  "Waiting for NEPALPAY payment. Customer must scan the dynamic QR first.",
              },
            },
          });
          return;
        }

        // Static QR — manual confirm via checkout API
        let qrPayload;
        if (isTakeaway) {
          qrPayload = {
            paymentMethod: "online",
            orderId,
            accountId: selectedBankId,
            ...buildCustomerCheckoutFields(),
          };
        } else {
          qrPayload = {
            checkoutAll: true,
            sessionId: table?.data?.sessionId,
            paymentMethod: "online",
            cashOrCredit: "cash",
            accountId: selectedBankId,
            ...buildCustomerCheckoutFields(),
          };
        }

        const response = await checkoutOrderApi({
          id: checkoutTableId,
          body: withDiscount(qrPayload),
        }).unwrap();

        if (response?.success) {
          await finishCheckoutAfterPayment(response);
        } else {
          handleResponse({ res: response });
        }
        return;
      }

      if (paymentType === "split") {
        const payments = sanitizeSplitPayments(splitPaymentData);
        if (!payments) {
          handleError({
            error: {
              data: {
                message:
                  "Set up split payment before completing the sale. Each line needs a valid account and amount.",
              },
            },
          });
          return;
        }

        const splitTotal = roundMoney(
          payments.reduce((sum, payment) => sum + payment.amount, 0),
        );
        if (!amountsMatchWithinEpsilon(splitTotal, currentDueAmount)) {
          handleError({
            error: {
              data: {
                message: `Split payments (${splitTotal.toFixed(2)}) must equal the amount due (${currentDueAmount.toFixed(2)}).`,
              },
            },
          });
          return;
        }

        const memberCustomerId =
          linkedCustomer?.id != null ? Number(linkedCustomer.id) : null;

        const resolvedOrderId = resolvePositiveId(
          !Array.isArray(orderId) ? orderId : null,
          Array.isArray(orderId) && orderId.length === 1 ? orderId[0] : null,
          checkoutOrderId,
        );

        const selectiveMainItemIds =
          unpaidSelectedIds.length > 0
            ? unpaidSelectedIds.map(Number)
            : selectedIds.map(Number);

        const splitBody = {
          ...buildSplitCheckoutBody({
            payments,
            orderId:
              payingSubset || !resolvedOrderId
                ? null
                : resolvedOrderId,
            orderItemIds:
              payingSubset || (!resolvedOrderId && isSelective)
                ? selectiveMainItemIds
                : undefined,
            checkoutAll:
              !payingSubset && !resolvedOrderId && !isSelective,
            customerId: memberCustomerId,
            discountAmount:
              currentAdditionalDiscount > 0
                ? currentAdditionalDiscount
                : undefined,
            sessionId: table?.data?.sessionId ?? null,
          }),
          ...buildCustomerCheckoutFields(),
        };

        let response: any;
        try {
          response = await checkoutOrderApi({
            id: checkoutTableId,
            body: splitBody,
          }).unwrap();
        } catch (error) {
          if (isCheckoutTypeValidationError(error) && resolvedOrderId) {
            const sequentialBodies = buildSequentialSplitBodies({
              orderId: resolvedOrderId,
              payments,
              customerId: memberCustomerId,
              discountAmount:
                currentAdditionalDiscount > 0
                  ? currentAdditionalDiscount
                  : undefined,
            }).map((body) => ({
              ...body,
              ...buildCustomerCheckoutFields(),
            }));

            let lastResponse: any;
            for (const body of sequentialBodies) {
              lastResponse = await checkoutOrderApi({
                id: checkoutTableId,
                body,
              }).unwrap();
              if (!lastResponse?.success) {
                handleResponse({ res: lastResponse });
                return;
              }
            }
            response = lastResponse;
          } else {
            throw error;
          }
        }

        if (response?.success) {
          await finishCheckoutAfterPayment(response);
        } else {
          handleResponse({ res: response });
        }
        return;
      }
    } catch (error) {
      handleError({ error });
    }
  };

  const handleOpenPreview = () => {
    setShowPreview(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
  };

  const handleSubmitAndPrint = async () => {
    try {
      setShowPreview(true);
      await new Promise((res) => setTimeout(res, 300));
      await handlePayment();
      await printBill();
    } catch (e) {
      handleError({ error: e });
    }
  };

  const displayCustomerName = useMemo(() => {
    if (linkedCustomer) {
      const name = [linkedCustomer.firstName, linkedCustomer.lastName]
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(
          (part) =>
            part &&
            part.toLowerCase() !== "null" &&
            part.toLowerCase() !== "undefined",
        )
        .join(" ");
      return name || "Customer";
    }
    return "Guest";
  }, [linkedCustomer]);

  const previewData = useMemo(() => {
    const getItemAddons = (parent: any, raw: any[]) => {
      const embedded = Array.isArray(parent?.addons)
        ? parent.addons.map((ad: any, idx: number) => {
            const name = ad?.addon?.name ?? ad?.name ?? `Addon #${idx + 1}`;
            const price = Number(ad?.price ?? ad?.addon?.price ?? 0);
            const quantity = Number(ad?.quantity ?? 1);
            return {
              id:
                ad?.id ??
                ad?.orderItemId ??
                ad?.addonId ??
                `${parent.id}_ad_${idx}`,
              addonId: ad?.addonId ?? ad?.addon?.id,
              name,
              quantity,
              price,
              subtotal: Number(ad?.subtotal ?? price),
            };
          })
        : [];
      if (embedded.length > 0) return embedded;
      return raw
        .filter((it) => it.parentOrderItemId === parent.id)
        .map((a: any) => ({
          id: a.id,
          addonId: a.addonId,
          name: a?.product?.name ?? `Addon #${a.id}`,
          quantity: Number(a.quantity ?? 0),
          price: Number(a.price ?? 0),
          subtotal: Number(a.subtotal ?? 0),
        }));
    };

    // Single order
    if (!Array.isArray(orderId)) {
      const orderData: any = order?.data || {};
      const raw: any[] = Array.isArray(orderData.orderItems)
        ? orderData.orderItems
        : [];
      const parents = raw.filter((it) => !it.parentOrderItemId);
      const items = parents.map((parent: any) => {
        const addons = getItemAddons(parent, raw);
        const addonsTotal = addons.reduce(
          (s: number, a: any) => s + (Number(a.subtotal) || 0),
          0,
        );
        const baseSubtotal = Number(
          parent.subtotal ??
            Number(parent?.product?.price ?? parent.price ?? 0) *
              Number(parent.quantity ?? 0),
        );
        return {
          id: parent.id,
          orderId: orderData.id,
          productName: parent?.product?.name ?? parent.productName ?? "Item",
          imageUrl: getCheckoutItemImageUrl(parent),
          quantity: Number(parent.quantity ?? 0),
          productPrice: Number(parent?.product?.price ?? parent.price ?? 0),
          subtotal: baseSubtotal,
          status: parent.status ?? "pending",
          departmentId:
            parent.departmentId ??
            parent?.product?.departmentId ??
            parent?.openItem?.departmentId ??
            null,
          productDepartmentId: parent?.product?.departmentId ?? null,
          openItemDepartmentId: parent?.openItem?.departmentId ?? null,
          productId: parent.productId ?? undefined,
          openItemId: parent.openItemId ?? undefined,
          itemDiscount: Number(parent.discount ?? 0),
          listLineTotal:
            Number(parent?.product?.price ?? parent.productPrice ?? parent.price ?? 0) *
              Number(parent.quantity ?? 0) +
            addonsTotal,
          catalogLineTotal:
            Number(parent?.product?.price ?? parent.productPrice ?? parent.price ?? 0) *
              Number(parent.quantity ?? 0) +
            addonsTotal,
          addons,
          totalWithAddons: baseSubtotal + addonsTotal,
        };
      });

      return {
        orderNumber: orderData.orderNumber,
        tableNo: orderData?.table?.tableNo ?? table?.data?.tableNo ?? null,
        orderType: orderData.orderType,
        deliveryAddress: orderData.deliveryAddress,
        orderNote: orderData.saleNote || orderData.orderNote,
        customerInfo: {
          name: displayCustomerName,
          phone: linkedCustomer?.mobileNo
            ? String(linkedCustomer.mobileNo)
            : orderData?.customer?.mobileNo,
        },
        items,
        totalAmount:
          orderData.calculatedTotal ?? Number(orderData.totalAmount ?? 0),
      };
    }

    // Checkout all (multiple orders)
    const orders = Array.isArray(activeOrdersResp?.data?.orders)
      ? activeOrdersResp?.data?.orders
      : [];
    const items = orders.flatMap((o: any) => {
      const raw: any[] = Array.isArray(o?.orderItems) ? o.orderItems : [];
      const parents = raw.filter((it) => !it.parentOrderItemId);
      return parents.map((parent: any) => {
        const addons = getItemAddons(parent, raw);
        const addonsTotal = addons.reduce(
          (s: number, a: any) => s + (Number(a.subtotal) || 0),
          0,
        );
        const baseSubtotal = Number(
          parent.subtotal ??
            Number(
              parent?.product?.price ??
                parent.productPrice ??
                parent.price ??
                0,
            ) * Number(parent.quantity ?? 0),
        );
        return {
          id: parent.id,
          orderId: o.id,
          productName: parent?.product?.name ?? parent.productName ?? "Item",
          imageUrl: getCheckoutItemImageUrl(parent),
          quantity: Number(parent.quantity ?? 0),
          productPrice: Number(
            parent?.product?.price ?? parent.productPrice ?? parent.price ?? 0,
          ),
          subtotal: baseSubtotal,
          status: parent.status ?? "pending",
          departmentId:
            parent.departmentId ??
            parent?.product?.departmentId ??
            parent?.openItem?.departmentId ??
            null,
          productDepartmentId: parent?.product?.departmentId ?? null,
          openItemDepartmentId: parent?.openItem?.departmentId ?? null,
          productId: parent.productId ?? undefined,
          openItemId: parent.openItemId ?? undefined,
          itemDiscount: Number(parent.discount ?? 0),
          listLineTotal:
            Number(
              parent?.product?.price ?? parent.productPrice ?? parent.price ?? 0,
            ) *
              Number(parent.quantity ?? 0) +
            addonsTotal,
          catalogLineTotal:
            Number(
              parent?.product?.price ?? parent.productPrice ?? parent.price ?? 0,
            ) *
              Number(parent.quantity ?? 0) +
            addonsTotal,
          addons,
          totalWithAddons: baseSubtotal + addonsTotal,
        };
      });
    });
    const totalAmount = orders.reduce(
      (sum: number, o: any) => sum + Number(o?.totalAmount ?? 0),
      0,
    );

    return {
      orderNumber: undefined,
      tableNo: table?.data?.tableNo ?? null,
      orderType: undefined,
      deliveryAddress: undefined,
      orderNote: undefined,
      customerInfo: { name: displayCustomerName },
      items,
      totalAmount,
    };
  }, [
    orderId,
    order,
    table,
    activeOrdersResp,
    displayCustomerName,
    linkedCustomer,
  ]);

  const items = previewData.items as any[];

  const orderInfo = !Array.isArray(orderId) ? order?.data : null;
  const isPartiallyPaid = orderInfo?.paymentStatus === "partially_paid";
  const orderGrandTotal = Number(
    orderInfo?.calculatedTotal ?? orderInfo?.totalAmount ?? 0,
  );
  const orderRemainingDue = Number(orderInfo?.payableAmount ?? 0);
  const isUnpaidCreditSale =
    Array.isArray(orderInfo?.paymentMethods) &&
    orderInfo.paymentMethods.some(
      (method: unknown) => String(method).toLowerCase() === "credit",
    ) &&
    (orderInfo?.paymentStatus === "pending" ||
      orderInfo?.paymentStatus === "partially_paid") &&
    orderRemainingDue > CHECKOUT_ROUND_EPS;
  const previouslyPaid =
    (isPartiallyPaid || isUnpaidCreditSale) && orderGrandTotal > 0
      ? Math.max(0, orderGrandTotal - orderRemainingDue)
      : 0;

  const dueItemIds = useMemo(() => {
    if (isUnpaidCreditSale) {
      return new Set(items.map((it: any) => String(it.id)));
    }
    if (!isPartiallyPaid || orderRemainingDue <= 0) return new Set<string>();
    return findDueItemIds(items, orderRemainingDue);
  }, [items, isPartiallyPaid, isUnpaidCreditSale, orderRemainingDue]);

  const unpaidItemIds = useMemo(
    () =>
      items
        .filter((it) => getItemPaymentState(it, dueItemIds) === "due")
        .map((it) => String(it.id)),
    [items, dueItemIds],
  );

  const dueItemIdsKey = useMemo(
    () => [...dueItemIds].sort().join(","),
    [dueItemIds],
  );

  const allSelected =
    unpaidItemIds.length > 0 &&
    unpaidItemIds.every((id) => selectedIds.includes(id));

  const itemIds = useMemo(
    () => (items || []).map((it) => String(it.id)),
    [items],
  );

  useEffect(() => {
    if (itemIds.length === 0) {
      setSelectedIds([]);
      return;
    }
    if (selectedItemIds && selectedItemIds.length > 0) {
      const incoming = selectedItemIds.map((n) => String(n));
      const filtered = itemIds.filter((id) => incoming.includes(id));
      setSelectedIds(filtered);
      return;
    }
    if (
      (isPartiallyPaid || isUnpaidCreditSale) &&
      unpaidItemIds.length > 0
    ) {
      setSelectedIds(unpaidItemIds);
      return;
    }
    setSelectedIds(itemIds);
  }, [
    orderId,
    itemIds,
    selectedItemIds,
    isPartiallyPaid,
    isUnpaidCreditSale,
    dueItemIdsKey,
    unpaidItemIds,
  ]);

  const toggleSelectAll = () => {
    if (unpaidItemIds.length === 0) return;
    setSelectedIds((prev) =>
      unpaidItemIds.every((id) => prev.includes(id)) ? [] : unpaidItemIds,
    );
  };

  const toggleRow = (id: any, isPaid: boolean) => {
    if (isPaid) return;
    const sid = String(id);
    setSelectedIds((prev) =>
      prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid],
    );
  };

  const selectedDueItems = useMemo(() => {
    if (!items || items.length === 0) return [];
    const set = new Set(selectedIds);
    return items.filter(
      (it: any) =>
        set.has(String(it.id)) &&
        getItemPaymentState(it, dueItemIds) === "due",
    );
  }, [items, selectedIds, dueItemIds]);

  // Subtotal of only selected, still-unpaid items
  const selectedSubtotal = useMemo(
    () =>
      selectedDueItems.reduce(
        (sum: number, it: any) => sum + getCheckoutItemLineTotal(it),
        0,
      ),
    [selectedDueItems],
  );

  const catalogSelectedSubtotal = useMemo(
    () =>
      selectedDueItems.reduce(
        (sum: number, it: any) => sum + getItemListLineTotal(it),
        0,
      ),
    [selectedDueItems],
  );

  const checkoutSubtotal = selectedSubtotal;

  const impliedItemDiscount = Math.max(
    0,
    catalogSelectedSubtotal - checkoutSubtotal,
  );

  const {
    totalDiscount: totalAccumulatedDiscount,
    additionalCheckoutDiscount,
    dueAmount,
  } = useMemo(
    () =>
      resolveCheckoutDiscounts({
        catalogSubtotal: catalogSelectedSubtotal,
        checkoutSubtotal,
        discountMode,
        discountInput,
        discountTouched,
        overrideTotalDiscount,
      }),
    [
      catalogSelectedSubtotal,
      checkoutSubtotal,
      discountMode,
      discountInput,
      discountTouched,
      overrideTotalDiscount,
    ],
  );

  useEffect(() => {
    if (paymentType === "cash") {
      setTenderAmount(dueAmount.toFixed(2));
    }
  }, [paymentType, dueAmount]);

  useEffect(() => {
    if (discountTouched) return;

    if (impliedItemDiscount <= CHECKOUT_ROUND_EPS) {
      setDiscountInput("");
      return;
    }

    if (discountMode === "amount") {
      setDiscountInput(impliedItemDiscount.toFixed(2));
      return;
    }

    if (catalogSelectedSubtotal > 0) {
      setDiscountInput(
        ((impliedItemDiscount / catalogSelectedSubtotal) * 100).toFixed(1),
      );
    }
  }, [
    discountTouched,
    impliedItemDiscount,
    catalogSelectedSubtotal,
    discountMode,
  ]);

  const handleDiscountModeChange = (mode: "amount" | "percent") => {
    if (mode === discountMode) return;

    const displayDiscount =
      overrideTotalDiscount ?? impliedItemDiscount;

    if (mode === "percent" && catalogSelectedSubtotal > 0) {
      setDiscountInput(
        displayDiscount > 0
          ? ((displayDiscount / catalogSelectedSubtotal) * 100).toFixed(1)
          : "",
      );
    } else {
      setDiscountInput(displayDiscount > 0 ? displayDiscount.toFixed(2) : "");
    }

    setDiscountMode(mode);
  };

  const handleDiscountInputChange = (value: string) => {
    setDiscountTouched(true);
    setDiscountInput(value);

    const raw = parseFloat(value);
    if (!Number.isFinite(raw) || raw <= 0 || catalogSelectedSubtotal <= 0) {
      setOverrideTotalDiscount(null);
      return;
    }

    if (discountMode === "percent") {
      setOverrideTotalDiscount(
        Math.min(
          catalogSelectedSubtotal,
          roundMoney((catalogSelectedSubtotal * Math.min(raw, 100)) / 100),
        ),
      );
      return;
    }

    setOverrideTotalDiscount(
      Math.min(catalogSelectedSubtotal, roundMoney(raw)),
    );
  };

  const tenderValue = parseFloat(tenderAmount) || 0;
  const changeDue = Math.max(0, tenderValue - dueAmount);
  const amountDue = Math.max(0, dueAmount - tenderValue);
  const cashTenderShort =
    paymentType === "cash" &&
    tenderAmount.trim() !== "" &&
    tenderValue + CHECKOUT_ROUND_EPS < dueAmount;
  const cashTenderExcessive =
    paymentType === "cash" && tenderValue > dueAmount + CHECKOUT_ROUND_EPS;

  const handleTenderAmountChange = (value: string) => {
    if (value === "" || value === ".") {
      setTenderAmount(value);
      return;
    }

    const parsed = parseFloat(value);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    if (parsed > dueAmount) {
      setTenderAmount(dueAmount.toFixed(2));
      return;
    }

    setTenderAmount(value);
  };
  const tableLabel =
    order?.data?.table?.tableNo || table?.data?.tableNo || null;
  const checkoutTitle = tableLabel
    ? `Checkout - Table ${tableLabel}`
    : order?.data?.orderNumber
      ? `Sale Checkout — ${order.data.orderNumber}`
      : "Sale Checkout";

  useEffect(() => {
    paymentRecordedRef.current = false;
    setIsPaymentSuccess(false);
    setTenderAmount("");
    setPaymentType("cash");
    resetCheckoutFormState();
    if (!Array.isArray(orderId) && orderId != null) {
      refetchOrder();
    }
  }, [orderId]);

  const canUseDynamicQr =
    isNepalPaySelected &&
    checkoutOrderId != null &&
    dueAmount > 0 &&
    paymentType === "qr" &&
    !!selectedBankId;

  useEffect(() => {
    dynamicIntentRef.current = dynamicIntent;
  }, [dynamicIntent]);

  useEffect(() => {
    setDynamicIntent(null);
    setDynamicQrError(null);
  }, [selectedBankId]);

  useEffect(() => {
    if (!canUseDynamicQr) return;

    const seq = ++qrRefreshSeqRef.current;
    setDynamicQrError(null);

    const timer = setTimeout(() => {
      const refreshQr = async () => {
        const previous = dynamicIntentRef.current;

        if (
          previous?.status === "pending" &&
          Math.abs(Number(previous.amount) - dueAmount) >= 0.01
        ) {
          try {
            await cancelQrPayment(previous.id).unwrap();
          } catch {
            /* backend may already have replaced it */
          }
          if (seq !== qrRefreshSeqRef.current) return;
          setDynamicIntent(null);
        }

        const fetchFreshQr = async (attempt = 0): Promise<void> => {
          const res = await initiateQrPayment({
            orderId: checkoutOrderId!,
            amount: dueAmount,
            accountId: selectedBankId ?? undefined,
          }).unwrap();

          if (seq !== qrRefreshSeqRef.current) return;

          if (!res.success || !res.data) {
            setDynamicIntent(null);
            setDynamicQrError(
              res.message || "Unable to generate dynamic QR. Try again.",
            );
            return;
          }

          const intent = res.data;
          const amountMatches =
            Math.abs(Number(intent.amount) - dueAmount) < 0.01;

          if (!amountMatches) {
            if (intent.status === "pending" && attempt < 2) {
              try {
                await cancelQrPayment(intent.id).unwrap();
              } catch {
                /* retry initiate anyway */
              }
              if (seq !== qrRefreshSeqRef.current) return;
              return fetchFreshQr(attempt + 1);
            }

            setDynamicIntent(null);
            setDynamicQrError(
              "QR amount is out of date. Change the total and try again.",
            );
            return;
          }

          setDynamicIntent(intent);
          setDynamicQrError(null);
        };

        try {
          await fetchFreshQr();
        } catch (error: any) {
          if (seq !== qrRefreshSeqRef.current) return;
          setDynamicIntent(null);
          setDynamicQrError(
            error?.data?.msg ||
              error?.data?.message ||
              "Unable to generate dynamic QR. Try again or use static QR.",
          );
        }
      };

      void refreshQr();
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [
    canUseDynamicQr,
    checkoutOrderId,
    dueAmount,
    selectedBankId,
    cancelQrPayment,
    initiateQrPayment,
  ]);

  useEffect(() => {
    if (!dynamicIntent || dynamicIntent.status !== "pending") return;

    const poll = async () => {
      try {
        const res = await fetchQrStatus(dynamicIntent.id).unwrap();
        if (res.success && res.data) {
          setDynamicIntent(res.data);
          if (res.data.status === "paid") {
            await finishCheckoutAfterPayment({
              success: true,
              data: { orders: [{ paymentStatus: "paid" }] },
            });
          }
        }
      } catch {
        /* ignore transient poll errors */
      }
    };

    const interval = setInterval(poll, 3000);
    poll();
    return () => clearInterval(interval);
  }, [dynamicIntent?.id, dynamicIntent?.status, fetchQrStatus, onClose]);

  const orderIdForBill = Array.isArray(orderId) ? null : orderId;

  const billData = useMemo<any>(() => {
    const selectedSet = new Set(selectedIds);
    const filteredItems = (previewData.items || []).filter((it: any) =>
      selectedSet.has(String(it.id)),
    );
    return {
      ...previewData,
      items: filteredItems,
      totalAmount: checkoutSubtotal,
      discount: totalAccumulatedDiscount,
    };
  }, [
    previewData,
    selectedIds,
    checkoutSubtotal,
    totalAccumulatedDiscount,
  ]);

  const showItemPicker = unpaidItemIds.length > 1;

  useEffect(() => {
    setSplitPaymentData(null);
  }, [
    totalAccumulatedDiscount,
    additionalCheckoutDiscount,
    selectedIds.join(","),
    dueAmount,
    paymentType,
  ]);

  const paymentSubmitDisabled =
    (!isPartiallyPaid && dueAmount <= CHECKOUT_ROUND_EPS) ||
    (paymentType === "split" && splitPaymentData === null) ||
    (paymentType === "credit" && !canSellOnCredit) ||
    (paymentType === "cash" && !selectedCashId) ||
    (paymentType === "cash" &&
      (cashTenderShort ||
        cashTenderExcessive ||
        tenderValue + CHECKOUT_ROUND_EPS < dueAmount)) ||
    (paymentType === "qr" && !selectedBankId) ||
    (paymentType === "qr" &&
      isNepalPaySelected &&
      dynamicIntent?.status !== "paid");

  const paymentSubmitLabel =
    isPartiallyPaid && dueAmount <= CHECKOUT_ROUND_EPS
      ? "Complete Sale"
      : paymentType === "credit"
        ? `Put on credit · ${CurrencySign}${dueAmount.toFixed(2)}`
        : paymentType === "cash" || paymentType === "split"
          ? `Complete Sale · ${CurrencySign}${dueAmount.toFixed(2)}`
          : paymentType === "qr" &&
              isNepalPaySelected &&
              dynamicIntent?.status === "paid"
            ? "Done"
            : paymentType === "qr" && isNepalPaySelected
              ? "Waiting for QR payment…"
              : "Confirm QR Payment";

  if (!orderId) return null;

  return (
    <>
      <div className={styles.page}>
        {isPaymentSuccess ? (
          <div className={styles.successPage}>
            <div className={`${styles.successContainer} text-center`}>
              <div className={styles.checkmarkContainer}>
                <svg
                  className={styles.checkmark}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 52 52"
                >
                  <circle
                    className={styles.checkmarkCircle}
                    cx="26"
                    cy="26"
                    r="25"
                    fill="none"
                  />
                  <path
                    className={styles.checkmarkCheck}
                    fill="none"
                    d="M14.1 27.2l7.1 7.2 16.7-16.8"
                  />
                </svg>
              </div>
              <p className={styles.successMessage}>Payment Successful!</p>
            </div>
          </div>
        ) : (
          <>
            <header className={styles.pageHeader}>
              <button
                type="button"
                onClick={handleClose}
                className={styles.backLink}
                aria-label="Back"
              >
                <IoMdArrowRoundBack size={20} />
              </button>
              <div className={styles.pageHeaderText}>
                <h1 className={styles.checkoutHeading}>Take Payment</h1>
                <p className={styles.checkoutSubheading}>{checkoutTitle}</p>
              </div>
            </header>

            <div className={styles.checkoutLayout}>
              <div className={styles.checkoutMain}>
                <div className={styles.amountHero}>
                  <span className={styles.amountHeroValue}>
                    {CurrencySign} {dueAmount.toFixed(2)}
                  </span>
                  <span className={styles.amountHeroLabel}>
                    {isPartiallyPaid ? "left to pay" : "to collect"}
                  </span>
                  {isPartiallyPaid && previouslyPaid > 0 ? (
                    <span className={styles.amountHeroPaid}>
                      {CurrencySign} {previouslyPaid.toFixed(2)} paid already
                    </span>
                  ) : null}
                  {additionalCheckoutDiscount > 0 ? (
                    <span className={styles.amountHeroDiscount}>
                      {CurrencySign} {checkoutSubtotal.toFixed(2)} −{" "}
                      {additionalCheckoutDiscount.toFixed(2)} extra at checkout
                    </span>
                  ) : null}
                </div>

                <div className={styles.panelBody}>
                {totalAccumulatedDiscount > 0 ? (
                  <div className={styles.discountSummary}>
                    <span>Total discount saved</span>
                    <strong>
                      −{CurrencySign} {totalAccumulatedDiscount.toFixed(2)}
                    </strong>
                  </div>
                ) : null}

                <section className={styles.discountSection}>
                  <span className={styles.discountLabel}>Discount</span>
                  <div className={styles.discountRow}>
                    <div className={styles.discountMode}>
                      <button
                        type="button"
                        className={`${styles.discountModeBtn} ${
                          discountMode === "amount" ? styles.discountModeBtnOn : ""
                        }`}
                        onClick={() => handleDiscountModeChange("amount")}
                      >
                        {CurrencySign}
                      </button>
                      <button
                        type="button"
                        className={`${styles.discountModeBtn} ${
                          discountMode === "percent" ? styles.discountModeBtnOn : ""
                        }`}
                        onClick={() => handleDiscountModeChange("percent")}
                      >
                        %
                      </button>
                    </div>
                    <input
                      type="number"
                      min="0"
                      step={discountMode === "percent" ? "1" : "0.01"}
                      max={discountMode === "percent" ? "100" : undefined}
                      value={discountInput}
                      onChange={(e) => handleDiscountInputChange(e.target.value)}
                      placeholder={discountMode === "percent" ? "0" : "0.00"}
                      className={styles.discountInput}
                    />
                  </div>
                </section>

                {items.length > 0 && (
                  <section className={styles.itemsSection}>
                    <div className={styles.itemsSectionHead}>
                      <h2 className={styles.sectionTitle}>Items</h2>
                      {showItemPicker ? (
                        <button
                          type="button"
                          className={styles.textAction}
                          onClick={toggleSelectAll}
                        >
                          {allSelected ? "Clear all" : "Select all"}
                        </button>
                      ) : null}
                    </div>
                    {showItemPicker ? (
                      <p className={styles.itemsHint}>Tap name to select items</p>
                    ) : null}
                    <div className={styles.itemList}>
                      {items?.map((it: any) => {
                        const sid = String(it.id);
                        const isItemPaid =
                          getItemPaymentState(it, dueItemIds) === "paid";
                        const isSelected = selectedIds.includes(sid);
                        const lineTotal = getCheckoutItemLineTotal(it);
                        return (
                          <div
                            key={sid}
                            className={`${styles.itemRow} ${
                              isItemPaid
                                ? styles.itemRowPaid
                                : isSelected
                                  ? styles.itemRowOn
                                  : ""
                            }`}
                          >
                            <button
                              type="button"
                              disabled={isItemPaid}
                              onClick={() => toggleRow(it.id, isItemPaid)}
                              className={styles.itemRowSelect}
                            >
                              <img
                                src={it.imageUrl || DishPlaceHolder}
                                alt=""
                                className={styles.itemRowImage}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    DishPlaceHolder;
                                }}
                              />
                              <span className={styles.itemRowName}>
                                {isItemPaid ? "✓ " : ""}
                                {it.productName}
                              </span>
                            </button>
                            {!isItemPaid && isSelected ? (
                              <button
                                type="button"
                                onClick={() => toggleRow(it.id, isItemPaid)}
                                className={styles.itemRemoveBtn}
                                aria-label={`Remove ${it.productName}`}
                              >
                                ×
                              </button>
                            ) : null}
                            <div className={styles.itemRowPriceWrap}>
                              <span className={styles.itemRowCurrency}>
                                {CurrencySign}
                              </span>
                              <span
                                className={styles.itemRowPriceReadOnly}
                                aria-label={`Price for ${it.productName}`}
                              >
                                {lineTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                </div>
              </div>

              <aside className={styles.checkoutAside}>
                <CheckoutCustomerPicker
                  linkedCustomer={linkedCustomer}
                  onSelectCustomer={handleSelectCustomer}
                  onClearCustomer={handleClearCustomer}
                  requestAddCustomerKey={requestAddCustomerKey}
                  creditHint={!canSellOnCredit}
                />

                <div className={styles.payPanel}>
                  <div className={styles.payPanelHeader}>
                    <h3 className={styles.paySectionTitle}>
                      {paymentType === "split"
                        ? "Split payment"
                        : "How are they paying?"}
                    </h3>
                    <button
                      type="button"
                      className={`${styles.splitLinkBtn} ${
                        paymentType === "split" ? styles.splitLinkBtnActive : ""
                      }`}
                      onClick={() =>
                        setPaymentType((prev) =>
                          prev === "split" ? "cash" : "split",
                        )
                      }
                    >
                      <Split size={14} />
                      {paymentType === "split" ? "Single payment" : "Split"}
                    </button>
                  </div>

                  {paymentType === "split" ? (
                    <SplitPayment
                      key={dueAmount.toFixed(2)}
                      grandTotal={dueAmount}
                      setSplitPaymentData={setSplitPaymentData}
                      isMemberAssigned={!!linkedCustomer}
                    />
                  ) : (
                    <>
                      <div className={styles.paymentSourceGrid}>
                        {paymentSources.length === 0 ? (
                          <p className={styles.payHintError}>
                            No active payment accounts found.
                          </p>
                        ) : (
                          paymentSources.map((source) => {
                            const isCash = source.accountType === "cash";
                            const isActive =
                              (isCash &&
                                paymentType === "cash" &&
                                selectedCashId === source.id) ||
                              (!isCash &&
                                paymentType === "qr" &&
                                selectedBankId === source.id);
                            return (
                              <button
                                key={source.id}
                                type="button"
                                className={`${styles.paymentSourceBtn} ${
                                  isActive ? styles.paymentSourceBtnActive : ""
                                }`}
                                onClick={() => {
                                  if (isCash) {
                                    setPaymentType("cash");
                                    setSelectedCashId(source.id);
                                  } else {
                                    setPaymentType("qr");
                                    setSelectedBankId(source.id);
                                  }
                                }}
                              >
                                {isCash ? (
                                  <Banknote size={16} />
                                ) : (
                                  <QrCode size={16} />
                                )}
                                <span className={styles.paymentSourceName}>
                                  {source.name}
                                </span>
                                <span className={styles.paymentSourceMeta}>
                                  {isCash
                                    ? "Cash counter"
                                    : source.supportsDynamicQr
                                      ? "Dynamic QR"
                                      : "Static QR"}
                                </span>
                              </button>
                            );
                          })
                        )}
                        <button
                          type="button"
                          className={`${styles.paymentSourceBtn} ${
                            paymentType === "credit"
                              ? styles.paymentSourceBtnActive
                              : ""
                          } ${
                            !canSellOnCredit
                              ? styles.paymentSourceBtnDisabled
                              : ""
                          }`}
                          title={
                            canSellOnCredit
                              ? "Charge this sale to the customer account"
                              : "Add or select a customer to enable credit"
                          }
                          onClick={() => {
                            if (!canSellOnCredit) {
                              pendingCreditAfterCustomerRef.current = true;
                              setRequestAddCustomerKey((n) => n + 1);
                              return;
                            }
                            setPaymentType("credit");
                          }}
                        >
                          <CalendarClock size={16} />
                          <span className={styles.paymentSourceName}>
                            Credit
                          </span>
                          <span className={styles.paymentSourceMeta}>
                            {canSellOnCredit
                              ? "Pay later"
                              : "Customer required"}
                          </span>
                        </button>
                      </div>

                      {paymentType === "credit" && canSellOnCredit ? (
                        <div className={styles.cashPanel}>
                          <p className={styles.payHint}>
                            No payment collected now.{" "}
                            {creditCustomerLabel || "This customer"} will owe{" "}
                            {CurrencySign}
                            {dueAmount.toFixed(2)}. Collect later from Sales →
                            Pay.
                          </p>
                        </div>
                      ) : null}

                      {paymentType === "cash" && (
                        <div className={styles.cashPanel}>
                          <p className={styles.payHint}>
                            {selectedPaymentSource?.name ??
                              "Select a cash counter"}
                          </p>
                          <label
                            className={styles.fieldLabel}
                            htmlFor="cash-received"
                          >
                            Cash received
                          </label>
                          <input
                            id="cash-received"
                            type="number"
                            value={tenderAmount}
                            onChange={(e) =>
                              handleTenderAmountChange(e.target.value)
                            }
                            placeholder="0.00"
                            className={`${styles.tenderInput} ${
                              cashTenderShort || cashTenderExcessive
                                ? styles.tenderInputError
                                : ""
                            }`}
                            min="0"
                            max={dueAmount}
                            step="0.01"
                          />
                          {cashTenderShort ? (
                            <p className={styles.payHintError}>
                              Cash received must be at least {CurrencySign}{" "}
                              {dueAmount.toFixed(2)}
                            </p>
                          ) : null}
                          <div className={styles.changeBox}>
                            <span className={styles.changeLabel}>
                              {tenderValue >= dueAmount ? "Change" : "Short"}
                            </span>
                            <span
                              className={`${styles.changeValue} ${
                                tenderValue >= dueAmount
                                  ? styles.changeValueGood
                                  : styles.changeValueWarn
                              }`}
                            >
                              {CurrencySign}{" "}
                              {(tenderValue >= dueAmount
                                ? changeDue
                                : amountDue
                              ).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}

                      {paymentType === "qr" && (
                        <div className={styles.payBlockBody}>
                          <p className={styles.payHint}>
                            {selectedPaymentSource?.name ??
                              "Select a bank or wallet"}
                          </p>

                          <div className={styles.qrPreview}>
                            {selectedBankId && isNepalPaySelected && (
                              <>
                                {dynamicQrError && (
                                  <p className={styles.payHintError}>
                                    {dynamicQrError}
                                  </p>
                                )}
                                {!dynamicQrError &&
                                  (!dynamicIntent ||
                                    Math.abs(dynamicIntent.amount - dueAmount) >=
                                      0.01) && (
                                    <p className={styles.payHint}>Updating QR…</p>
                                  )}
                                {dynamicIntent &&
                                  Math.abs(dynamicIntent.amount - dueAmount) <
                                    0.01 && (
                                    <DynamicQrDisplay
                                      qrImageUrl={dynamicIntent.qrImageUrl}
                                      qrPayload={dynamicIntent.qrPayload}
                                      amount={dynamicIntent.amount}
                                      merchantTxnRef={
                                        dynamicIntent.merchantTxnRef
                                      }
                                      expiresAt={dynamicIntent.expiresAt}
                                      status={dynamicIntent.status}
                                    />
                                  )}
                              </>
                            )}
                            {selectedBankId && !isNepalPaySelected && (
                              <img
                                src={
                                  bankQrUrl
                                    ? buildAssetUrl(bankQrUrl)
                                    : QR_IMAGE
                                }
                                alt="Scan to pay"
                                className={styles.qrImage}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    QR_IMAGE;
                                }}
                              />
                            )}
                            {!selectedBankId && (
                              <p className={styles.payHint}>
                                Choose a QR account to continue
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div className={styles.payActions}>
                    <button
                      type="button"
                      disabled={paymentSubmitDisabled}
                      onClick={handlePayment}
                      className={styles.completeBtn}
                    >
                      {paymentSubmitLabel}
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenPreview}
                      className={styles.previewBtn}
                    >
                      Preview bill
                    </button>
                    <button
                      type="button"
                      disabled={paymentSubmitDisabled}
                      onClick={handleSubmitAndPrint}
                      className={styles.printBtn}
                    >
                      <Printer size={15} />
                      Print & pay
                    </button>
                  </div>
                </div>
              </aside>
            </div>

            <div className={styles.mobileActionBar}>
              <button
                type="button"
                onClick={handleOpenPreview}
                className={styles.previewBtn}
              >
                Preview bill
              </button>
              <button
                type="button"
                disabled={paymentSubmitDisabled}
                onClick={handleSubmitAndPrint}
                className={styles.printBtn}
              >
                <Printer size={15} />
                Print & pay
              </button>
              <button
                type="button"
                disabled={paymentSubmitDisabled}
                onClick={handlePayment}
                className={styles.completeBtn}
              >
                {paymentSubmitLabel}
              </button>
            </div>
          </>
        )}
      </div>
      {/* Preview Modal */}
      {/* <CheckoutPreview
        isOpen={showPreview}
        onClose={handleClosePreview}
        data={previewData}
        onCompletePayment={async () => {
          await handlePayment();
          handleClosePreview();
        }}
      /> */}
      <Bill
        ref={billRef}
        isOpen={showPreview}
        onClose={handleClosePreview}
        orderId={orderIdForBill}
        data={billData}
        customerInfo={previewData.customerInfo}
        onPrintBill={printBill}
        onCompletePayment={async () => {
          await handlePayment();
          handleClosePreview();
        }}
        className="bill-print"
      />
    </>
  );
};

export default Checkout;
