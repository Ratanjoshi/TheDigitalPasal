"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import Link from "next/link";
import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { formatNpr, type Product } from "@/data/catalog";

export function ProductCard({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, wishlist, cart } = useShop();
  const saved = wishlist.includes(p.id);
  const inCart = cart.some((line) => line.productId === p.id);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition duration-300 hover:-translate-y-1 hover:border-primary/15 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-surface">
        <Link href={`/product/${p.slug}`} aria-label={`View ${p.name}`}>
          <FallbackImage
            src={p.image}
            alt={p.name}
            loading="lazy"
            width={480}
            height={480}
            className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-[1.04]"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount > 0 && (
            <span className="rounded-md bg-gold px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-gold-foreground">
              SAVE {discount}%
            </span>
          )}
          {p.badge && !discount && (
            <span className="rounded-md bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground">
              {p.badge}
            </span>
          )}
        </div>
        <button
          aria-label={saved ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`}
          aria-pressed={saved}
          onClick={() => toggleWishlist(p.id)}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-background/95 shadow-card backdrop-blur transition ${saved ? "border-destructive/25 text-destructive hover:bg-destructive/10" : "border-border/70 text-foreground hover:border-destructive/30 hover:text-destructive"}`}
        >
          <Heart
            className={`h-4 w-4 transition-all ${saved ? "fill-destructive text-destructive motion-safe:animate-[badge-pop_0.2s_ease-out]" : ""}`}
          />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <p className="truncate text-[10px] font-bold uppercase tracking-[0.13em] text-muted-foreground sm:text-[11px]">
          {p.brand} <span className="text-border">/</span> {p.category}
        </p>
        <h3 className="mt-2 line-clamp-2 min-h-10 text-[13px] font-semibold leading-5 tracking-tight sm:text-sm">
          <Link
            href={`/product/${p.slug}`}
            className="transition hover:text-primary"
          >
            {p.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="font-bold text-foreground">{p.rating}</span>
          <span>({p.reviews})</span>
          {p.stock > 0 && p.stock <= 5 && (
            <span className="ml-auto hidden font-semibold text-gold-dark sm:inline">Low stock</span>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="text-[15px] font-extrabold tracking-tight text-primary sm:text-lg">
            {formatNpr(p.price)}
          </p>
          {p.oldPrice && (
            <p className="text-[10px] text-muted-foreground line-through sm:text-xs">
              {formatNpr(p.oldPrice)}
            </p>
          )}
        </div>
        <button
          disabled={!p.stock}
          aria-label={
            p.stock
              ? inCart
                ? `${p.name} is in your cart. Add another`
                : `Add ${p.name} to cart`
              : `${p.name} is out of stock`
          }
          onClick={() => addToCart(p.id)}
          className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-xs font-bold transition active:scale-[0.98] disabled:opacity-40 sm:text-sm ${inCart ? "border-primary bg-background text-primary hover:bg-accent" : "border-primary bg-primary text-primary-foreground hover:border-navy hover:bg-navy"}`}
        >
          {inCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
          <span>{!p.stock ? "Out of stock" : inCart ? "Added to cart" : "Add to cart"}</span>
        </button>
      </div>
    </article>
  );
}
