import Checkout from "@/pages/Order/components/CheckoutModal";
import { parseCheckoutSearchParams } from "@/utils/checkoutNavigation";
import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const checkoutParams = useMemo(
    () => parseCheckoutSearchParams(searchParams),
    [searchParams],
  );

  const handleClose = () => {
    navigate(checkoutParams.returnTo);
  };

  if (checkoutParams.orderId == null) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-xl font-bold text-slate-900">No sale selected</h1>
        <p className="text-sm text-slate-500">
          Open checkout from a sale or table to collect payment.
        </p>
        <button
          type="button"
          onClick={handleClose}
          className="rounded-lg bg-[#1e3a5f] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Checkout
        onClose={handleClose}
        onPaymentSuccess={handleClose}
        tableId={checkoutParams.tableId}
        orderId={checkoutParams.orderId}
        selectedItemIds={checkoutParams.selectedItemIds}
        discardUnpaidOnClose={checkoutParams.discardUnpaidOnClose}
      />
    </div>
  );
}
