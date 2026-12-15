"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Pagination } from "@/components/common/Pagination";
import { Reveal } from "@/components/common/Reveal";
import { formatNpr, products } from "@/data/catalog";
import { paginate } from "@/lib/pagination";

const BRANDS_PER_PAGE = 8;

const brands = Array.from(new Set(products.map((product) => product.brand)))
  .sort((a, b) => a.localeCompare(b))
  .map((name) => {
    const items = products.filter((product) => product.brand === name);
    return {
      name,
      count: items.length,
      from: Math.min(...items.map((product) => product.price)),
      image: items[0]!.image,
    };
  });

export function BrandSection() {
  const [page, setPage] = useState(1);
  const result = useMemo(() => paginate(brands, page, BRANDS_PER_PAGE), [page]);

  return (
    <section className="section-container mt-20">
      <Reveal>
        <div className="overflow-hidden rounded-3xl bg-primary px-4 py-8 sm:px-8 sm:py-10">
          <h2 className="text-center text-2xl font-extrabold tracking-[-0.035em] text-primary-foreground sm:text-3xl">
            Shop by brand
          </h2>
          <span className="mx-auto mt-3 block h-1 w-16 rounded-full bg-gold" />
          <ul
            key={result.currentPage}
            className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          >
            {result.items.map((brand, index) => (
              <li
                key={brand.name}
                className="motion-safe:animate-[card-rise_0.45s_ease-out_both]"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <Link
                  href={`/search?q=${encodeURIComponent(brand.name)}`}
                  aria-label={`Shop ${brand.name} products`}
                  className="group relative flex h-full flex-col items-center rounded-2xl bg-background p-5 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                  <span className="h-20 w-20 overflow-hidden rounded-full border-2 border-gold/40 bg-surface transition group-hover:border-gold">
                    <FallbackImage
                      src={brand.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  </span>
                  <span className="mt-4 text-base font-extrabold tracking-tight text-primary">
                    {brand.name}
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {brand.count} {brand.count === 1 ? "product" : "products"}
                  </span>
                  <span className="mt-1 text-xs font-bold text-primary">
                    From {formatNpr(brand.from)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {result.pageCount > 1 && (
            <div className="mx-auto mt-6 w-fit rounded-2xl bg-background p-2 [&>nav]:mt-0">
              <Pagination
                currentPage={result.currentPage}
                pageCount={result.pageCount}
                onChange={setPage}
                label="Brand pagination"
              />
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}
