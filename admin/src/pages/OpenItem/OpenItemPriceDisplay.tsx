import { CurrencySign } from "@/constants";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";
import {
  getOpenItemDiscountPercent,
  hasOpenItemDiscount,
} from "./schema";

type OpenItemPriceDisplayProps = {
  originalPrice?: number | string | null;
  salePrice?: number | string | null;
  /** inline = table/cards (default); detailed = form preview with labels */
  variant?: "inline" | "detailed";
};

export default function OpenItemPriceDisplay({
  originalPrice,
  salePrice,
  variant = "inline",
}: OpenItemPriceDisplayProps) {
  const sale = Number(salePrice) || 0;
  const discounted = hasOpenItemDiscount(originalPrice, salePrice);
  const discountPct = getOpenItemDiscountPercent(originalPrice, salePrice);

  if (!discounted) {
    return (
      <span className="whitespace-nowrap font-semibold text-gray-900">
        {CurrencySign} {formatNepaliCurrency(sale)}
      </span>
    );
  }

  const original = Number(originalPrice) || 0;

  if (variant === "detailed") {
    return (
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Was
          </span>
          <span className="text-gray-400 line-through">
            {CurrencySign} {formatNepaliCurrency(original)}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Now
          </span>
          <span className="text-lg font-bold text-primaryColor">
            {CurrencySign} {formatNepaliCurrency(sale)}
          </span>
        </div>
        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
          {discountPct}% OFF
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-nowrap items-center gap-2 whitespace-nowrap">
      <span className="whitespace-nowrap text-sm font-bold text-primaryColor">
        {CurrencySign} {formatNepaliCurrency(sale)}
      </span>
      <span className="whitespace-nowrap text-xs text-gray-400 line-through">
        {CurrencySign} {formatNepaliCurrency(original)}
      </span>
      <span className="inline-flex shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-emerald-700">
        {discountPct}% OFF
      </span>
    </div>
  );
}
