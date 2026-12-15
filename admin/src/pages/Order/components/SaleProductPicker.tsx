import { CurrencySign } from "@/constants";
import { formatNepaliCurrency } from "@/pages/Dashboard/chartUtils";
import { Search, Shirt } from "lucide-react";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { buildAssetUrl } from "@/utils/buildAssetUrl";

type Product = {
  id: string | number;
  name: string;
  productCode?: string;
  barcode?: string;
  price: number;
  departmentId: number;
  quantity?: number;
  stockStatus?: string;
  hasVariant?: boolean;
  variants?: { id: number; name: string; quantity?: number; price?: number }[];
  mediaArr?: { imageUrl: string }[];
  addons?: unknown[];
};

type SaleProductPickerProps = {
  products: Product[];
  isLoading: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onAddProduct: (product: Product) => void;
  cartQuantities: Record<string, number>;
};

/** On-hand units available to sell (sum of sizes when size-tracked). */
export function getAvailableStock(product: {
  quantity?: number;
  hasVariant?: boolean;
  variants?: { quantity?: number }[];
}): number {
  if (product.hasVariant && Array.isArray(product.variants)) {
    if (product.variants.length === 0) return 0;
    return product.variants.reduce(
      (sum, v) => sum + Math.max(0, Number(v.quantity) || 0),
      0,
    );
  }
  return Math.max(0, Number(product.quantity) || 0);
}

function ProductImage({ product }: { product: Product }) {
  const src = product.mediaArr?.[0]?.imageUrl
    ? buildAssetUrl(product.mediaArr[0].imageUrl)
    : DishPlaceHolder;

  return (
    <img
      src={src}
      alt={product.name}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      loading="lazy"
      onError={(e) => {
        (e.target as HTMLImageElement).src = DishPlaceHolder;
      }}
    />
  );
}

export default function SaleProductPicker({
  products,
  isLoading,
  searchTerm,
  onSearchChange,
  onAddProduct,
  cartQuantities,
}: SaleProductPickerProps) {
  return (
    <section className="flex w-full min-w-0 min-h-[420px] flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm lg:min-h-[calc(100vh-11rem)]">
      <div className="border-b border-gray-100 bg-gray-50/60 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Products</h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Search, tap, or scan a barcode to add items
            </p>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name or code..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-primaryColor/40 focus:outline-none focus:ring-2 focus:ring-primaryColor/20"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-5">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-gray-100 overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-gray-100" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">
              {searchTerm
                ? `${products.length} result${products.length === 1 ? "" : "s"}`
                : "Catalog"}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((product) => {
                const inCart = cartQuantities[String(product.id)] || 0;
                const available = getAvailableStock(product);
                const outOfStock = available <= 0;
                const remaining = Math.max(0, available - inCart);

                return (
                  <article
                    key={product.id}
                    className={`group relative flex flex-col rounded-xl border bg-white overflow-hidden transition-all duration-200 ${
                      outOfStock
                        ? "border-gray-200 opacity-75"
                        : "border-gray-200 hover:border-primaryColor/30 hover:shadow-md"
                    }`}
                  >
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => onAddProduct(product)}
                      className="flex flex-col flex-1 text-left disabled:cursor-not-allowed"
                    >
                      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                        <ProductImage product={product} />
                        {outOfStock ? (
                          <span className="absolute inset-x-0 bottom-0 bg-red-600/90 px-2 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-white">
                            No stock
                          </span>
                        ) : null}
                        {inCart > 0 && !outOfStock ? (
                          <span className="absolute top-2 right-2 rounded-full bg-primaryColor text-white text-xs font-semibold px-2 py-0.5 shadow-sm">
                            {inCart} in cart
                          </span>
                        ) : null}
                      </div>
                      <div className="p-3 flex flex-col flex-1 gap-1">
                        <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-snug">
                          {product.name}
                        </h3>
                        {product.productCode ? (
                          <p className="text-xs text-gray-400 font-medium">
                            {product.productCode}
                          </p>
                        ) : null}
                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <span className="min-w-0 text-sm font-bold text-primaryColor whitespace-nowrap tabular-nums">
                            {CurrencySign}
                            {formatNepaliCurrency(Number(product.price))}
                          </span>
                          {!outOfStock ? (
                            <span className="text-[11px] font-medium text-gray-500 tabular-nums">
                              {remaining} left
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-red-600">
                              Out of stock
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Shirt className="h-7 w-7 text-gray-400" />
            </div>
            <p className="text-gray-700 font-medium">
              {searchTerm ? "No products found" : "No products in catalog"}
            </p>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              {searchTerm
                ? "Try a different name or product code"
                : "Add products to your catalog first"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
