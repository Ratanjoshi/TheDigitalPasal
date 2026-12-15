"use client";

import { fieldClass } from "@/components/common/Shared";
import { PriceRangeFilter } from "@/components/product/PriceRangeFilter";
import type { ListingSearch, ListingSearchPatch } from "@/lib/listing";
import { categories } from "@/data/catalog";

export function FilterPanel({
  search,
  onChange,
  lockedCategory,
  id,
}: {
  search: ListingSearch;
  onChange: (patch: ListingSearchPatch) => void;
  lockedCategory?: string | undefined;
  id: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-primary">Filter products</h2>
        <button
          onClick={() =>
            onChange({
              category: undefined,
              min: undefined,
              max: undefined,
              rating: undefined,
              stock: undefined,
              deals: undefined,
              newArrival: undefined,
              bestSeller: undefined,
            })
          }
          className="text-xs font-semibold text-primary hover:underline"
        >
          Reset
        </button>
      </div>
      {!lockedCategory && (
        <fieldset>
          <legend className="text-sm font-semibold">Category</legend>
          <div className="mt-3 space-y-2">
            {categories.map((category) => (
              <label
                key={category.slug}
                className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"
              >
                <input
                  type="radio"
                  name={`${id}-category`}
                  checked={search.category === category.slug}
                  onChange={() => onChange({ category: category.slug })}
                  className="accent-[var(--primary)]"
                />
                {category.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <PriceRangeFilter min={search.min} max={search.max} onChange={onChange} />
      <label className="block border-t border-border pt-5 text-sm font-semibold">
        Minimum rating
        <select
          value={search.rating ?? ""}
          onChange={(event) =>
            onChange({ rating: event.target.value ? Number(event.target.value) : undefined })
          }
          className={fieldClass}
        >
          <option value="">Any rating</option>
          <option value="4.5">4.5 & above</option>
          <option value="4.7">4.7 & above</option>
          <option value="4.8">4.8 & above</option>
        </select>
      </label>
      <label className="flex cursor-pointer items-center gap-3 border-t border-border pt-5 text-sm font-medium">
        <input
          type="checkbox"
          checked={search.stock ?? false}
          onChange={(event) => onChange({ stock: event.target.checked || undefined })}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        In stock only
      </label>
    </div>
  );
}
