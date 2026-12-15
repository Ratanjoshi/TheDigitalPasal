import { buildAssetUrl } from "@/utils/buildAssetUrl";
import { useGetProductCategoryByIdQuery } from "@/redux/services/productCategory";
import { useEffect, useState } from "react";
import DishPlaceHolder from "@/assets/clothing_placeholder.svg";
import { Tag } from "lucide-react";

function CategoryImage({ src, alt }: { src?: string | null; alt: string }) {
  const resolved = src ? buildAssetUrl(src) : DishPlaceHolder;
  const [imageSrc, setImageSrc] = useState(resolved);

  useEffect(() => {
    setImageSrc(src ? buildAssetUrl(src) : DishPlaceHolder);
  }, [src]);

  return (
    <img
      src={imageSrc}
      className="h-full w-full object-contain p-4"
      alt={alt}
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

export default function ListCategoryDetails({ id }: { id: number | null }) {
  const { data: productCategory } = useGetProductCategoryByIdQuery(id, {
    skip: id == null,
  });

  const category = productCategory?.data;

  return (
    <div className="-mx-4 -mt-4">
      <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primaryColor/10 text-primaryColor">
          <Tag size={20} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Category Detail
          </h2>
          <p className="text-xs text-gray-500">
            Overview of the selected category
          </p>
        </div>
      </div>

      <div className="space-y-6 px-6 py-6">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          <div className="flex h-44 items-center justify-center bg-white">
            <CategoryImage
              src={category?.imageUrl}
              alt={category?.name || "Category image"}
            />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900">
            {category?.name || "—"}
          </h3>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50/50 px-4">
          <Row label="Name" value={category?.name || "—"} />
          <Row
            label="Slug"
            value={
              <span className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-medium text-gray-600">
                {category?.slug || "—"}
              </span>
            }
          />
        </div>

        {category?.description?.trim() && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">
              Description
            </h3>
            <p className="whitespace-pre-wrap rounded-xl border border-gray-200 bg-white p-4 text-sm leading-relaxed text-gray-600">
              {category.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
