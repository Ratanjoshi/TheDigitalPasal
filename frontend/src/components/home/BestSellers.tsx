"use client";

import { useState } from "react";
import type { Product } from "@/data/catalog";

type CategoryTab = { name: string; slug: string };
import { ProductRail } from "@/components/product/ProductRail";
import { Section } from "@/components/home/Section";

export function BestSellers({
  products,
  categories,
}: {
  products: Product[];
  categories: CategoryTab[];
}) {
  const [bestCategory, setBestCategory] = useState("all");
  const visible =
    bestCategory === "all"
      ? products
      : products.filter((product) => product.categorySlug === bestCategory);

  return (
    <Section id="best" title="Best sellers" action>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1" aria-label="Filter best sellers">
        {[{ name: "All", slug: "all" }, ...categories].map((category) => (
          <button
            key={category.slug}
            type="button"
            aria-pressed={bestCategory === category.slug}
            onClick={() => setBestCategory(category.slug)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${bestCategory === category.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-primary"}`}
          >
            {category.name}
          </button>
        ))}
      </div>
      <ProductRail key={bestCategory} products={visible} label={`${bestCategory} best sellers`} />
    </Section>
  );
}
