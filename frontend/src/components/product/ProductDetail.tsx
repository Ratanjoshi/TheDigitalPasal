"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Expand,
  Heart,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { FallbackImage } from "@/components/common/FallbackImage";
import { QuantitySelector } from "@/components/common/Shared";
import { ProductCard } from "@/components/product/ProductCard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useShop } from "@/context/ShopContext";
import { formatNpr, products, type Product } from "@/data/catalog";

type Tab = "description" | "specifications" | "reviews";

export function ProductDetail({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist, cart, addRecentlyViewed, recentlyViewed } = useShop();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("description");

  useEffect(() => {
    setQuantity(1);
    setImageIndex(0);
    addRecentlyViewed(product.id);
  }, [product.id, addRecentlyViewed]);

  const saved = wishlist.includes(product.id);
  const inCart = cart.some((line) => line.productId === product.id);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const related = products
    .filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id)
    .slice(0, 4);
  const recent = recentlyViewed
    .flatMap((id) => {
      const item = products.find((candidate) => candidate.id === id);
      return item && item.id !== product.id ? [item] : [];
    })
    .filter((item) => !related.some((candidate) => candidate.id === item.id))
    .slice(0, 4);
  const currentImage = product.images[imageIndex] ?? product.image;

  function buyNow() {
    addToCart(product.id, quantity);
    router.push("/checkout");
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="hover:text-primary">Shop</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/category/${product.categorySlug}`} className="hover:text-primary">
            {product.category}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span aria-current="page" className="max-w-48 truncate">{product.name}</span>
        </nav>

        <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
          <div className="grid gap-4 sm:grid-cols-[82px_1fr]">
            <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={imageIndex === index}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-surface transition ${imageIndex === index ? "border-primary" : "border-transparent hover:border-border"}`}
                >
                  <FallbackImage src={image} alt="" className="h-full w-full object-cover mix-blend-multiply" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="group relative order-1 aspect-square overflow-hidden rounded-2xl border border-border bg-surface sm:order-2"
              aria-label="Enlarge product image"
            >
              <FallbackImage
                src={currentImage}
                alt={product.name}
                className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background shadow-card">
                <Expand className="h-4 w-4 text-primary" />
              </span>
              {product.badge && (
                <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">
                  {product.badge}
                </span>
              )}
            </button>
          </div>

          <div>
            <Link
              href={`/category/${product.categorySlug}`}
              className="text-xs font-bold uppercase tracking-[0.18em] text-gold-dark"
            >
              {product.category}
            </Link>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-primary sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              by <span className="font-semibold text-foreground">{product.brand}</span>
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="flex text-gold">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-gold" />
                ))}
              </span>
              <strong>{product.rating}</strong>
              <button
                type="button"
                onClick={() => setTab("reviews")}
                className="text-muted-foreground underline-offset-4 hover:underline"
              >
                {product.reviews} reviews
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-primary">{formatNpr(product.price)}</span>
              {product.oldPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatNpr(product.oldPrice)}
                  </span>
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-primary">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className={`mt-3 flex items-center gap-2 text-sm font-semibold ${product.stock ? "text-success" : "text-destructive"}`}>
              <span className={`h-2 w-2 rounded-full ${product.stock ? "bg-success" : "bg-destructive"}`} />
              {product.stock ? `In stock — ${product.stock} available` : "Currently out of stock"}
            </p>

            <p className="mt-6 text-sm leading-7 text-muted-foreground">{product.description}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <QuantitySelector
                value={quantity}
                max={Math.max(1, product.stock)}
                onChange={(value) => setQuantity(Math.min(Math.max(1, value), Math.max(1, product.stock)))}
              />
              <button
                type="button"
                disabled={!product.stock}
                onClick={() => addToCart(product.id, quantity)}
                className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none ${inCart ? "border-primary bg-background text-primary hover:bg-accent" : "border-primary bg-primary text-primary-foreground hover:border-navy hover:bg-navy"}`}
              >
                {inCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {inCart ? "Added to cart" : "Add to Cart"}
              </button>
              <button
                type="button"
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={saved}
                onClick={() => toggleWishlist(product.id)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${saved ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-border hover:border-destructive/30 hover:text-destructive"}`}
              >
                <Heart className={`h-5 w-5 ${saved ? "fill-destructive text-destructive" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.stock}
              onClick={buyNow}
              className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-bold text-gold-foreground transition hover:bg-gold-hover disabled:opacity-40 sm:w-auto sm:min-w-56"
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </button>

            <div className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
              {[
                { icon: Truck, title: "Fast delivery", text: "Across Nepal" },
                { icon: RotateCcw, title: "Easy returns", text: "7-day policy" },
                {
                  icon: ShieldCheck,
                  title: "Warranty",
                  text: product.specifications["Warranty"] ?? "See specifications",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-3">
                  <item.icon className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="mt-16 overflow-hidden rounded-2xl border border-border">
          <div role="tablist" className="flex overflow-x-auto border-b border-border bg-secondary">
            {(["description", "specifications", "reviews"] as const).map((item) => (
              <button
                type="button"
                key={item}
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
                className={`shrink-0 px-6 py-4 text-sm font-semibold capitalize transition ${tab === item ? "border-b-2 border-primary bg-background text-primary" : "text-muted-foreground"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="p-6 sm:p-8">
            {tab === "description" && (
              <div className="max-w-3xl">
                <h2 className="text-xl font-bold text-primary">About this product</h2>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{product.description}</p>
                <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                  {Object.entries(product.specifications)
                    .slice(0, 3)
                    .map(([key, value]) => (
                      <li key={key} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        {key}: {value}
                      </li>
                    ))}
                </ul>
              </div>
            )}
            {tab === "specifications" && (
              <div className="max-w-3xl overflow-hidden rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <tbody>
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <tr key={key} className="border-b border-border last:border-0">
                        <th className="w-1/3 bg-secondary px-4 py-3 font-semibold text-primary">{key}</th>
                        <td className="px-4 py-3 text-muted-foreground">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {tab === "reviews" && (
              <div>
                <div className="flex items-center gap-4">
                  <p className="text-4xl font-extrabold text-primary">{product.rating}</p>
                  <div>
                    <div className="flex text-gold">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-4 w-4 fill-gold" />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Based on {product.reviews} sample reviews
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {[
                    { name: "Verified shopper", text: "Well packed, exactly as described and a smooth shopping experience." },
                    { name: "Happy customer", text: "Good value for the price. The product details made it easy to choose." },
                  ].map((review) => (
                    <blockquote key={review.name} className="rounded-xl bg-secondary p-5">
                      <div className="flex text-gold">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className="h-3.5 w-3.5 fill-gold" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">“{review.text}”</p>
                      <footer className="mt-3 text-xs font-semibold text-primary">{review.name} · Sample review</footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-secondary p-6">
            <Truck className="h-6 w-6 text-primary" />
            <h2 className="mt-3 font-bold text-primary">Shipping information</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Standard delivery is free above NPR 3,000 and NPR 250 below it. Express delivery is NPR 650.
              Delivery estimates are shown on mock orders.
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-6">
            <PackageCheck className="h-6 w-6 text-primary" />
            <h2 className="mt-3 font-bold text-primary">Return policy</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Eligible unused items can be requested for return within 7 days. See the return policy for
              category-specific conditions.
            </p>
            <Link href="/return-policy" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Read return policy
            </Link>
          </div>
        </section>

        {related.length > 0 && <ProductRow title="You may also like" items={related} />}
        {recent.length > 0 && <ProductRow title="Recently viewed" items={recent} />}
      </div>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-4xl rounded-2xl p-3">
          <DialogTitle className="sr-only">Enlarged image of {product.name}</DialogTitle>
          <FallbackImage
            src={currentImage}
            alt={product.name}
            className="max-h-[82vh] w-full rounded-xl object-contain bg-surface"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function ProductRow({ title, items }: { title: string; items: Product[] }) {
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-2xl font-bold text-primary">{title}</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} p={item} />
        ))}
      </div>
    </section>
  );
}
