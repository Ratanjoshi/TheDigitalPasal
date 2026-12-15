"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import { useState } from "react";
import Link from "next/link";
import { Check, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { formatNpr, products } from "@/data/catalog";
import { EmptyState, PageHeader } from "@/components/common/Shared";
import { Pagination } from "@/components/common/Pagination";
import { paginate } from "@/lib/pagination";


export function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, cart, ready } = useShop();
  const saved = products.filter((product) => wishlist.includes(product.id));
  const [page, setPage] = useState(1);
  const result = paginate(saved, page, 5);
  if (!ready)
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center text-muted-foreground">
        Loading your saved products…
      </div>
    );
  return (
    <>
      <PageHeader
        title="My Wishlist"
        description={
          saved.length
            ? `${saved.length} saved ${saved.length === 1 ? "product" : "products"}, stored on this device.`
            : "Keep your favourites together until you are ready to shop."
        }
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {saved.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here for later."
            action="Discover products"
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="hidden grid-cols-[1fr_150px_120px_260px] gap-5 bg-secondary px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid">
              <span>Product</span>
              <span>Price</span>
              <span>Availability</span>
              <span>Actions</span>
            </div>
            {result.items.map((product) => (
              <div
                key={product.id}
                className="grid gap-4 border-b border-border p-5 last:border-0 md:grid-cols-[1fr_150px_120px_260px] md:items-center"
              >
                <div className="flex gap-4">
                  <Link
                    href={`/product/${product.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-surface"
                  >
                    <FallbackImage
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover mix-blend-multiply"
                    />
                  </Link>
                  <div>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                    <Link
                      href={`/product/${product.slug}`}
                      className="mt-1 block font-semibold hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <Link
                      href={`/product/${product.slug}`}
                      className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
                    >
                      View product
                    </Link>
                  </div>
                </div>
                <p className="font-bold text-primary">{formatNpr(product.price)}</p>
                <p
                  className={`text-sm font-medium ${product.stock ? "text-success" : "text-destructive"}`}
                >
                  {product.stock ? "In stock" : "Out of stock"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={!product.stock}
                    onClick={() => addToCart(product.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold disabled:opacity-40 ${cart.some((line) => line.productId === product.id) ? "border-primary bg-background text-primary hover:bg-accent" : "border-primary bg-primary text-primary-foreground"}`}
                  >
                    {cart.some((line) => line.productId === product.id) ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ShoppingBag className="h-4 w-4" />
                    )}
                    {cart.some((line) => line.productId === product.id)
                      ? "Added to cart"
                      : "Add to Cart"}
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/5"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination
          currentPage={result.currentPage}
          pageCount={result.pageCount}
          onChange={setPage}
          label="Wishlist pagination"
        />
      </div>
    </>
  );
}
