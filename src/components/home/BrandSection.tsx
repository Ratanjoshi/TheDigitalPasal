"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FallbackImage } from "@/components/common/FallbackImage";
import { Reveal } from "@/components/common/Reveal";
import { formatNpr, products } from "@/data/catalog";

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
  const brandCard = (brand: (typeof brands)[number], index: number, duplicate = false) => (
    <li
      key={`${duplicate ? "duplicate-" : ""}${brand.name}`}
      className="w-[185px] shrink-0 sm:w-[220px]"
    >
      <Link
        href={`/search?q=${encodeURIComponent(brand.name)}`}
        aria-label={`Shop ${brand.name} products`}
        tabIndex={duplicate ? -1 : undefined}
        className="group relative mt-10 flex h-full flex-col items-center rounded-3xl bg-background px-5 pb-6 pt-14 text-center shadow-[0_24px_48px_-24px_rgba(1,0,128,0.35)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_36px_60px_-24px_rgba(1,0,128,0.45)]"
      >
        <span
          className="absolute -top-10 left-1/2 flex h-20 w-20 -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-surface shadow-card motion-safe:animate-[float_6s_ease-in-out_infinite]"
          style={{ animationDelay: `${index * 0.4}s` }}
        >
          <FallbackImage
            src={brand.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-110"
          />
        </span>
        <span className="text-base font-extrabold tracking-tight text-primary">{brand.name}</span>
        <span className="mt-1 text-xs text-muted-foreground">
          {brand.count} {brand.count === 1 ? "product" : "products"}
        </span>
        <span className="mt-1 text-xs font-bold text-primary">From {formatNpr(brand.from)}</span>
        <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-warm px-3 py-1.5 text-[11px] font-bold text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
          Shop brand
          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );

  return (
    <section className="mt-20 overflow-hidden">
      <Reveal>
        <div className="section-container text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-dark">
            Brands we carry
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-primary sm:text-4xl">
            Shop by brand
          </h2>
          <span className="mx-auto mt-4 block h-1 w-16 rounded-full bg-gold" />
        </div>

        <div className="brand-marquee mt-14" aria-label="Brands we carry">
          <div className="brand-marquee-track">
            <ul className="brand-marquee-group" aria-label="Brand list">
              {brands.map((brand, index) => brandCard(brand, index))}
            </ul>
            <ul className="brand-marquee-group" aria-hidden="true">
              {brands.map((brand, index) => brandCard(brand, index, true))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
