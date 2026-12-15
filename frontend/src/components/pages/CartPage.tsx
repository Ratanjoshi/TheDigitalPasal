"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { formatNpr } from "@/data/catalog";
import { EmptyState, PageHeader, PriceSummary, QuantitySelector } from "@/components/common/Shared";


export function CartPage() {
  const { cartProducts, cartCount, updateQuantity, removeFromCart, ready } = useShop();
  if (!ready)
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center text-muted-foreground">
        Loading your saved cart…
      </div>
    );
  const pricedItems = cartProducts.map(({ product, quantity }) => ({
    price: product.price,
    ...(product.oldPrice !== undefined ? { oldPrice: product.oldPrice } : {}),
    quantity,
  }));
  return (
    <>
      <PageHeader
        title="Shopping Cart"
        description={
          cartCount
            ? `${cartCount} ${cartCount === 1 ? "item" : "items"} saved on this device.`
            : "Your saved items will appear here."
        }
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {cartProducts.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Explore the catalogue and add something you like. Your cart will stay saved on this device."
          />
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            <div className="overflow-hidden rounded-2xl border border-border bg-background">
              <div className="hidden grid-cols-[1fr_140px_120px_110px_40px] gap-4 border-b border-border bg-secondary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid">
                <span>Product</span>
                <span>Quantity</span>
                <span>Price</span>
                <span>Total</span>
                <span className="sr-only">Remove</span>
              </div>
              {cartProducts.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="relative grid gap-4 border-b border-border p-4 last:border-0 sm:p-5 md:grid-cols-[1fr_140px_120px_110px_40px] md:items-center"
                >
                  <div className="flex min-w-0 gap-4">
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
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        {product.brand}
                      </p>
                      <Link
                        href={`/product/${product.slug}`}
                        className="mt-1 block text-sm font-semibold leading-5 hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-success">{product.stock} in stock</p>
                      <p className="mt-2 font-bold text-primary md:hidden">
                        {formatNpr(product.price)}
                      </p>
                    </div>
                  </div>
                  <QuantitySelector
                    value={quantity}
                    max={product.stock}
                    onChange={(value) => updateQuantity(product.id, value)}
                    label={`Quantity for ${product.name}`}
                  />
                  <p className="hidden text-sm font-medium md:block">{formatNpr(product.price)}</p>
                  <p className="hidden text-sm font-bold text-primary md:block">
                    {formatNpr(product.price * quantity)}
                  </p>
                  <button
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="absolute right-6 rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive md:static"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <aside className="rounded-2xl border border-border bg-secondary p-6 lg:sticky lg:top-36">
              <h2 className="mb-5 text-xl font-bold text-primary">Order Summary</h2>
              <PriceSummary items={pricedItems}>
                <Link
                  href="/checkout"
                  className="mt-6 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-navy"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Continue Shopping
                </Link>
              </PriceSummary>
              <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
                <ShoppingBag className="mr-1 inline h-3.5 w-3.5" />
                Mock checkout—no real order or payment is processed.
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
