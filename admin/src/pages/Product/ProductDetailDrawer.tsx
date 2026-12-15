import { useMemo, useState } from "react";
import Drawer from "@/components/Drawer";
import Loader from "@/components/Loader";
import Barcode from "@/components/Barcode";
import { CurrencySign } from "@/constants";
import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { useGetProductByIdQuery } from "@/redux/services/product";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { Package } from "lucide-react";

interface ProductDetailDrawerProps {
  productId: number | null;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  categoryName?: string;
}

function DetailImage({ src, alt }: { src: string; alt: string }) {
  const [imageSrc, setImageSrc] = useState(src);
  return (
    <img
      src={imageSrc}
      alt={alt}
      className="h-28 w-28 shrink-0 rounded-xl border border-gray-200 object-cover bg-gray-50"
      onError={() => setImageSrc(DishPlaceHolder)}
    />
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-b-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-semibold text-gray-900">
        {value}
      </span>
    </div>
  );
}

export default function ProductDetailDrawer({
  productId,
  isOpen,
  setIsOpen,
  categoryName,
}: Readonly<ProductDetailDrawerProps>) {
  const { data, isFetching } = useGetProductByIdQuery(productId, {
    skip: !productId || !isOpen,
  });

  const product = data?.data;

  const images = useMemo(() => {
    const arr = product?.mediaArr ?? [];
    return arr.length > 0
      ? arr.map((m: any) => buildAssetUrl(m.imageUrl))
      : [DishPlaceHolder];
  }, [product]);

  return (
    <Drawer
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      width="w-full sm:w-[36rem] lg:w-[42rem]"
      className="flex flex-col"
      showCloseButton={false}
    >
      <div className="-mx-4 -mt-4 flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primaryColor/10 text-primaryColor">
              <Package size={20} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Product Detail
              </h2>
              <p className="text-xs text-gray-500">
                Overview of the selected product
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close"
            className="rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {isFetching || !product ? (
          <div className="px-6 py-16">
            <Loader />
          </div>
        ) : (
          <div className="space-y-6 px-6 py-6">
            <div className="flex flex-wrap gap-3">
              {images.map((src: string, idx: number) => (
                <DetailImage
                  key={idx}
                  src={src}
                  alt={`${product.name} ${idx + 1}`}
                />
              ))}
            </div>

            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate text-xl font-bold text-gray-900">
                    {product.name}
                  </h3>
                  <span className="mt-1 inline-block rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-medium text-gray-600">
                    {product.productCode || "—"}
                  </span>
                </div>
                {!product.hasVariant && (
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-gray-400">Price</p>
                    <p className="text-xl font-bold text-primaryColor">
                      {CurrencySign} {Number(product.price || 0).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50/50 px-4">
              <Row label="Category" value={categoryName || "—"} />
              {!product.hasVariant && (
                <Row label="Quantity" value={product.quantity ?? "—"} />
              )}
            </div>

            {!product.hasVariant && product.barcode && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Barcode
                </h3>
                <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-4">
                  <Barcode value={product.barcode} />
                </div>
              </div>
            )}

            <div>
              <h3 className="mb-2 text-sm font-semibold text-gray-900">
                Description
              </h3>
              <p className="whitespace-pre-wrap rounded-xl border border-gray-200 bg-white p-4 text-sm leading-relaxed text-gray-600">
                {product.description?.trim() || "No description provided."}
              </p>
            </div>

            {product.hasVariant && product.variants?.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Sizes
                </h3>
                <div className="space-y-3">
                  {product.variants.map((v: any) => (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900">{v.name}</p>
                        <p className="text-sm text-gray-500">
                          {CurrencySign} {Number(v.price || 0).toFixed(2)} · Qty{" "}
                          {v.quantity}
                        </p>
                      </div>
                      {v.barcode ? (
                        <Barcode value={v.barcode} compact />
                      ) : (
                        <span className="text-sm text-gray-400">No barcode</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {product.addons?.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-900">
                  Accessories
                </h3>
                <ul className="space-y-2">
                  {product.addons.map((a: any) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-gray-900">{a.name}</span>
                      <span className="font-semibold text-primaryColor">
                        {CurrencySign} {Number(a.price || 0).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
