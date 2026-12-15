"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/data/catalog";

export function PromoTile({
  eyebrow,
  title,
  sub,
  product,
  dark,
}: {
  eyebrow: string;
  title: string;
  sub: string;
  product?: Product;
  dark?: boolean;
}) {
  if (!product) return null;
  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group relative flex min-h-[248px] overflow-hidden rounded-[1.75rem] border p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift lg:min-h-0 ${dark ? "border-navy bg-navy text-primary-foreground" : "border-border/70 bg-background text-primary"}`}
    >
      <div className="relative z-10 flex max-w-[52%] flex-col">
        <p
          className={`text-[10px] font-extrabold tracking-[0.16em] ${dark ? "text-gold" : "text-gold-dark"}`}
        >
          {eyebrow}
        </p>
        <p className="mt-3 text-xl font-extrabold leading-tight tracking-[-0.03em]">{title}</p>
        <p
          className={`mt-3 text-xs leading-5 ${dark ? "text-primary-foreground/60" : "text-muted-foreground"}`}
        >
          {sub}
        </p>
        <span
          className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-extrabold ${dark ? "text-gold" : "text-primary"}`}
        >
          Discover more
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
        </span>
      </div>
      <FallbackImage
        src={product.image}
        alt=""
        loading="lazy"
        className={`absolute -right-5 bottom-0 h-[88%] w-[52%] object-cover transition duration-500 group-hover:scale-105 ${dark ? "rounded-l-[5rem] opacity-90" : "mix-blend-multiply"}`}
      />
    </Link>
  );
}
