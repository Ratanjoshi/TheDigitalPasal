"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Product } from "@/data/catalog";
import { ProductCard } from "@/components/product/ProductCard";

export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const update = () => {
      setAtStart(element.scrollLeft <= 4);
      setAtEnd(element.scrollLeft + element.clientWidth >= element.scrollWidth - 4);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [products.length]);

  function move(direction: -1 | 1) {
    rail.current?.scrollBy({
      left: direction * rail.current.clientWidth * 0.82,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative" role="region" aria-label={label}>
      <div
        ref={rail}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%] xl:w-[23.6%]"
          >
            <ProductCard p={product} />
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label={`Scroll ${label} backwards`}
        disabled={atStart}
        onClick={() => move(-1)}
        className="absolute -left-5 top-[38%] hidden h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-primary shadow-lift transition hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-0 sm:flex"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label={`Scroll ${label} forwards`}
        disabled={atEnd}
        onClick={() => move(1)}
        className="absolute -right-5 top-[38%] hidden h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-primary shadow-lift transition hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-0 sm:flex"
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
