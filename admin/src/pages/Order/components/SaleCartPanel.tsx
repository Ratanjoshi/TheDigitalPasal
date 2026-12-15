import Button from "@/components/Button";
import { CurrencySign } from "@/constants";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";
import { CreditCard, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

export type SaleCartItem = {
  id: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
  status?: string;
  /** True when the catalog product has accessories that can be attached. */
  hasAvailableAddons?: boolean;
  addons?: {
    addonId: number;
    name: string;
    price: number;
    quantity: number;
  }[];
};

type SaleCartPanelProps = {
  items: SaleCartItem[];
  totalAmount: number;
  totalQuantity: number;
  isSubmitting: boolean;
  isEditMode: boolean;
  errorMessage?: string;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onAddonClick: (item: SaleCartItem) => void;
  onCancel: () => void;
  className?: string;
};

type SaleCheckoutActionsProps = {
  totalAmount: number;
  totalQuantity: number;
  isSubmitting: boolean;
  isEditMode: boolean;
  disabled: boolean;
  errorMessage?: string;
  onCancel: () => void;
  layout?: "sidebar" | "mobile";
};

function SaleCheckoutActions({
  totalAmount,
  totalQuantity,
  isSubmitting,
  isEditMode,
  disabled,
  errorMessage,
  onCancel,
  layout = "sidebar",
}: SaleCheckoutActionsProps) {
  const isMobile = layout === "mobile";

  return (
    <div
      className={
        isMobile
          ? "space-y-3"
          : "border-t border-gray-100 p-5 bg-gray-50/50 space-y-4"
      }
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-sm font-medium text-gray-600">Total</span>
          {!isMobile && (
            <p className="text-xs text-gray-400 mt-0.5">
              {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <span
          className={`font-bold text-primaryColor ${isMobile ? "text-lg" : "text-xl"}`}
        >
          {CurrencySign} {formatNepaliCurrency(totalAmount)}
        </span>
      </div>

      {errorMessage && (
        <p className="text-red-500 text-xs">{errorMessage}</p>
      )}

      <div className={`flex gap-2 ${isMobile ? "" : ""}`}>
        <button
          type="button"
          onClick={onCancel}
          className={`rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors ${
            isMobile ? "px-4 py-3" : "flex-1 px-4 py-2.5"
          }`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={disabled || isSubmitting}
          className={`rounded-xl bg-primaryColor hover:bg-primaryColor/90 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
            isMobile ? "flex-1 px-4 py-3" : "flex-1 px-4 py-2.5"
          }`}
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {isEditMode ? "Processing..." : "Processing..."}
            </>
          ) : (
            <>
              <CreditCard className="h-4 w-4" />
              Checkout
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function SaleMobileCheckoutBar({
  totalAmount,
  totalQuantity,
  isSubmitting,
  isEditMode,
  disabled,
  errorMessage,
  onCancel,
}: Omit<SaleCheckoutActionsProps, "layout">) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-sm shadow-[0_-4px_24px_rgba(15,23,42,0.08)] lg:hidden">
      <div className="mx-auto w-full max-w-full px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
          <span>
            {totalQuantity} item{totalQuantity === 1 ? "" : "s"} in sale
          </span>
          {totalQuantity > 0 && (
            <span className="font-medium text-primaryColor">
              {CurrencySign} {formatNepaliCurrency(totalAmount)}
            </span>
          )}
        </div>
        <SaleCheckoutActions
          totalAmount={totalAmount}
          totalQuantity={totalQuantity}
          isSubmitting={isSubmitting}
          isEditMode={isEditMode}
          disabled={disabled}
          errorMessage={errorMessage}
          onCancel={onCancel}
          layout="mobile"
        />
      </div>
    </div>
  );
}

export default function SaleCartPanel({
  items,
  totalAmount,
  totalQuantity,
  isSubmitting,
  isEditMode,
  errorMessage,
  onUpdateQuantity,
  onRemoveItem,
  onAddonClick,
  onCancel,
  className = "",
}: SaleCartPanelProps) {
  const activeItems = items.filter((i) => i.status !== "cancelled");

  return (
    <aside
      className={`w-full min-w-0 order-first lg:order-none lg:sticky lg:top-4 lg:shrink-0 ${className}`}
    >
      <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primaryColor/10">
              <ShoppingBag className="h-5 w-5 text-primaryColor" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Current Sale
              </h2>
              <p className="text-xs text-gray-500">
                {totalQuantity} item{totalQuantity === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        <div className="min-h-[120px] max-h-[240px] flex-1 overflow-y-auto p-3 sm:p-4 lg:max-h-none lg:min-h-[200px]">
          {activeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-xl border border-dashed border-gray-200 bg-gray-50/80">
              <ShoppingBag className="h-10 w-10 text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-600">
                Your sale is empty
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Pick products from the catalog to get started
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                if (item.status === "cancelled") return null;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-gray-100 bg-gray-50/80 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-gray-900 truncate">
                          {item.productName}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {CurrencySign}{" "}
                          {formatNepaliCurrency(item.productPrice)} each
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 shrink-0">
                        {CurrencySign}{" "}
                        {formatNepaliCurrency(item.subtotal)}
                      </p>
                    </div>

                    {item.addons && item.addons.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {item.addons.map((a) => {
                          const addonQty = Number(a.quantity || 1);
                          const addonUnitPrice = Number(a.price || 0);
                          const addonLineTotal = addonUnitPrice * addonQty;
                          return (
                            <li
                              key={`${item.id}_${a.addonId}`}
                              className="flex items-start justify-between gap-2 text-xs"
                            >
                              <span className="min-w-0 text-gray-600">
                                <span className="text-gray-400">+</span>{" "}
                                <span className="break-words">{a.name}</span>
                                <span className="ml-1 font-medium text-gray-700 whitespace-nowrap">
                                  × {addonQty}
                                </span>
                              </span>
                              <span className="shrink-0 font-medium text-gray-700 whitespace-nowrap">
                                {CurrencySign}{" "}
                                {formatNepaliCurrency(addonLineTotal)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden">
                        <button
                          type="button"
                          disabled={item.status === "preparing"}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity - 1)
                          }
                          className="h-8 w-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                          className="h-8 w-8 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {item.hasAvailableAddons ||
                        (item.addons?.length ?? 0) > 0 ? (
                          <button
                            type="button"
                            onClick={() => onAddonClick(item)}
                            className="text-xs text-primaryColor hover:underline px-2"
                          >
                            {item.addons?.length ? "Edit extras" : "Extras"}
                          </button>
                        ) : null}
                        <Button
                          type="button"
                          disabled={item.status === "preparing"}
                          handleClick={() => onRemoveItem(item.id)}
                          className="h-8 w-8 p-0 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="hidden lg:block">
          <SaleCheckoutActions
            totalAmount={totalAmount}
            totalQuantity={totalQuantity}
            isSubmitting={isSubmitting}
            isEditMode={isEditMode}
            disabled={activeItems.length === 0}
            errorMessage={errorMessage}
            onCancel={onCancel}
          />
        </div>
      </div>
    </aside>
  );
}
