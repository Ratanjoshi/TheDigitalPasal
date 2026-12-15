import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CreditCard,
  Headset,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { FallbackImage } from "@/components/common/FallbackImage";
import { Newsletter } from "@/components/common/Newsletter";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductRail } from "@/components/product/ProductRail";
import { Section } from "@/components/home/Section";
import { PromoTile } from "@/components/home/PromoTile";
import { BrandSection } from "@/components/home/BrandSection";
import { BestSellers } from "@/components/home/BestSellers";
import { categories, formatNpr, getProductById, products, type Product } from "@/data/catalog";

export const metadata: Metadata = {
  title: { absolute: "The Digital Pasal — Quality Everyday Products in Nepal" },
  description:
    "Shop electronics, fashion, home, beauty, sports and accessories with clear NPR prices and free standard delivery above NPR 3,000.",
  openGraph: {
    type: "website",
    title: "The Digital Pasal — Everything You Need, All in One Place",
    description: "Discover quality products, clear prices and a better shopping experience across Nepal.",
  },
};

const discountPercent = (product: Product) =>
  product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

export default function HomePage() {
  const featured = products.filter((product) => product.featured).slice(0, 8);
  const deals = products
    .filter((product) => product.oldPrice)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 4);
  const best = products.filter((product) => product.bestSeller).slice(0, 8);
  const bestCategories = categories.filter((category) =>
    best.some((product) => product.categorySlug === category.slug),
  ).slice(0, 4);
  const arrivals = products.filter((product) => product.newArrival).slice(0, 4);
  const savings = products
    .filter((product) => product.oldPrice)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(4, 8);

  return (
    <>
      <section className="bg-secondary/70 pb-7 pt-5 sm:pt-7">
        <div className="section-container">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.72fr)]">
            <div className="relative min-h-[540px] overflow-hidden rounded-[1.75rem] border border-border/60 bg-warm shadow-card sm:min-h-[520px]">
              <FallbackImage
                src="/images/hero.jpg"
                alt="Premium smartphone, headphones and smartwatch arranged on a light display"
                fetchPriority="high"
                width={1792}
                height={1008}
                className="absolute inset-0 h-full w-full object-cover object-[62%_center] sm:object-right"
              />
              <div className="absolute inset-0 bg-linear-to-r from-warm via-warm/95 to-warm/15 sm:via-warm/80" />
              <div className="absolute inset-0 bg-linear-to-t from-warm/60 via-transparent to-transparent sm:hidden" />
              <div className="relative flex min-h-[540px] max-w-xl flex-col justify-center px-6 py-10 sm:min-h-[520px] sm:px-10 lg:px-14 lg:py-16">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/35 bg-background/70 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-primary backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                  The year-end edit
                </span>
                <h1 className="mt-6 text-[2.65rem] font-extrabold leading-[1.04] tracking-[-0.055em] text-primary sm:text-6xl lg:text-[4.15rem]">
                  Good finds.
                  <br />
                  <span className="relative inline-block">
                    All in one place.
                    <span className="absolute -bottom-1 left-0 h-1 w-24 rounded-full bg-gold sm:-bottom-2 sm:w-32" />
                  </span>
                </h1>
                <p className="mt-7 max-w-md text-[15px] leading-7 text-foreground/70 sm:text-base">
                  Tech, style and everyday essentials—carefully selected for how Nepal lives, works
                  and plays.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-card transition hover:-translate-y-0.5 hover:bg-navy hover:shadow-lift"
                  >
                    Shop the collection
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/#categories"
                    className="inline-flex items-center rounded-xl border border-primary/15 bg-background/80 px-6 py-3.5 text-sm font-bold text-primary backdrop-blur transition hover:border-primary/40 hover:bg-background"
                  >
                    Explore categories
                  </Link>
                </div>
                <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold text-primary/75 sm:text-xs">
                  {["24 curated products", "Clear NPR pricing", "Easy, saved shopping"].map((item) => (
                    <span key={item} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-gold-dark" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <PromoTile
                eyebrow="WORK, ANYWHERE"
                title="Laptops for every ambition"
                sub="Portable performance, starting with clear NPR pricing."
                product={getProductById("p2")!}
                dark
              />
              <PromoTile
                eyebrow="THE AUDIO EDIT"
                title="Find your everyday sound"
                sub="Wireless audio for commutes, calls and quiet moments."
                product={getProductById("p3")!}
              />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-background lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: "Secure Shopping", description: "A clear demo checkout" },
              { icon: BadgeCheck, title: "Quality Products", description: "Detailed specifications" },
              { icon: Truck, title: "Nationwide Delivery", description: "Across Nepal" },
              { icon: Headset, title: "Local Support", description: "Help when you need it" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-3 border-b border-border px-4 py-4 last:border-0 odd:border-r sm:px-5 lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warm">
                  <item.icon className="h-4.5 w-4.5 text-gold-dark" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-primary sm:text-sm">{item.title}</p>
                  <p className="mt-0.5 truncate text-[10px] text-muted-foreground sm:text-xs">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section id="categories" title="Shop by category">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {categories.map((category) => {
            const count = products.filter((product) => product.categorySlug === category.slug).length;
            return (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-card"
              >
                <div className="aspect-[1.15] overflow-hidden bg-surface">
                  <FallbackImage
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[10px] font-extrabold tracking-[0.16em] text-gold-dark">
                    {count} products
                  </span>
                  <p className="mt-2 text-sm font-extrabold leading-5 tracking-tight text-primary">
                    {category.name}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground transition group-hover:text-primary">
                    Shop now
                    <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section title="Featured products" action>
        <ProductRail products={featured} label="featured products" />
      </Section>

      <section className="section-container mt-20">
        <div className="grid overflow-hidden rounded-3xl bg-primary text-primary-foreground lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10 flex flex-col justify-center p-7 sm:p-10 lg:p-12">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
              The everyday upgrade
            </p>
            <h2 className="mt-4 max-w-md text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl">
              Better essentials. Less guesswork.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/65">
              Useful details, honest demo pricing and a shopping list that stays with you. Find
              something that fits your routine.
            </p>
            <Link
              href="/shop?bestSeller=true"
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-extrabold text-gold-foreground transition hover:bg-gold-hover"
            >
              Shop customer favourites <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative min-h-72 overflow-hidden bg-surface">
            <FallbackImage
              src={getProductById("p3")!.image}
              alt="Navy wireless headphones"
              loading="lazy"
              className="absolute -right-2 bottom-0 h-full w-3/5 object-cover mix-blend-multiply transition duration-700 hover:scale-105 sm:right-8"
            />
            <FallbackImage
              src={getProductById("p4")!.image}
              alt="Pulse smartwatch"
              loading="lazy"
              className="absolute bottom-0 left-4 h-[80%] w-[43%] object-cover mix-blend-multiply sm:left-12"
            />
            <span className="absolute left-5 top-5 rounded-full border border-primary/10 bg-background px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary sm:left-8">
              Work · Travel · Play
            </span>
          </div>
        </div>
      </section>

      <section id="deals" className="section-container mt-20 scroll-mt-36">
        <div className="rounded-3xl border border-primary/5 bg-navy p-4 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-5 px-2 sm:flex-row sm:items-end sm:px-0">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
                <Zap className="h-4 w-4 fill-gold" />
                Limited-price edit
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-primary-foreground sm:text-4xl">
                Deals worth a closer look.
              </h2>
              <p className="mt-3 text-sm text-primary-foreground/60">
                Selected sample discounts, with every saving shown in NPR.
              </p>
            </div>
            <Link
              href="/shop?deals=true"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-gold/40 px-5 py-3 text-sm font-bold text-gold transition hover:bg-gold hover:text-gold-foreground"
            >
              Explore all deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {deals.map((product) => (
              <ProductCard key={product.id} p={product} />
            ))}
          </div>
        </div>
      </section>

      <Section title="Biggest savings" action="deals">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {savings.map((product) => (
            <Link
              key={product.id}
              href={`/product/${product.slug}`}
              className="group relative flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-background p-4 transition hover:border-gold/50 hover:shadow-card"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                <FallbackImage
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-gold-dark">
                  Save {discountPercent(product)}%
                </span>
                <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-5 text-primary">
                  {product.name}
                </h3>
                <p className="mt-2 text-sm font-extrabold text-primary">{formatNpr(product.price)}</p>
                {product.oldPrice && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground line-through">
                    {formatNpr(product.oldPrice)}
                  </p>
                )}
              </div>
              <ChevronRight className="absolute bottom-4 right-3 h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </Section>

      <BestSellers products={best} categories={bestCategories} />

      <Section id="new" title="New arrivals" action>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {arrivals.map((product) => (
            <ProductCard key={product.id} p={product} />
          ))}
        </div>
      </Section>

      <section className="section-container mt-20">
        <div className="grid overflow-hidden rounded-3xl border border-border bg-warm lg:grid-cols-2">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-dark">
              The Digital Pasal standard
            </p>
            <h2 className="mt-4 max-w-md text-3xl font-extrabold leading-tight tracking-[-0.035em] text-primary sm:text-4xl">
              Shopping should feel straightforward.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
              From useful specifications to transparent totals and locally saved order history, every
              step is designed to be clear.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-navy"
              >
                About our approach <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center gap-2 rounded-xl border border-primary/15 bg-background px-5 py-3 text-sm font-bold text-primary transition hover:border-primary/40"
              >
                Read FAQs
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px border-t border-border bg-border lg:border-l lg:border-t-0">
            {[
              { icon: BadgeCheck, title: "Thoughtful selection", text: "Details that help you choose" },
              { icon: CreditCard, title: "Clear pricing", text: "Every total shown in NPR" },
              { icon: PackageCheck, title: "Easy order tracking", text: "Your demo orders in one place" },
              { icon: Headset, title: "Helpful support", text: "Contact, delivery and return guidance" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-center bg-background p-5 transition hover:bg-secondary sm:p-7"
              >
                <item.icon className="h-6 w-6 text-gold-dark" />
                <p className="mt-4 text-sm font-extrabold text-primary">{item.title}</p>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BrandSection />

      <section className="section-container mt-20">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:px-14 lg:py-12">
          <span className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[42px] border-gold/10" />
          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
                The good stuff, occasionally
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
                New finds. Useful updates.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-primary-foreground/65">
                Save your interest in new arrivals and special offers. In this demo, your subscription
                stays only on this device.
              </p>
            </div>
            <div className="lg:justify-self-end">
              <Newsletter />
              <p className="mt-1 px-4 text-[10px] text-primary-foreground/45">
                No spam. No email is sent from this demonstration.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
