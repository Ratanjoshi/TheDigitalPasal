"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { Logo } from "@/components/layout/Logo";
import { FallbackImage } from "@/components/common/FallbackImage";
import { categories, formatNpr, products } from "@/data/catalog";
import { useShop } from "@/context/ShopContext";
import { getFirstName } from "@/lib/user";

const primaryNav = [
  { label: "Home", href: "/", icon: Home },
  { label: "All Products", href: "/shop", icon: LayoutGrid },
  { label: "Track Order", href: "/track-order", icon: PackageSearch },
];

const navLinkBase =
  "flex h-9 shrink-0 items-center rounded-lg px-3 text-[12px] font-bold transition";
const navLinkActive = "bg-accent text-primary";
const navLinkIdle = "text-muted-foreground hover:bg-accent hover:text-primary";

export function Header() {
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount, wishlist, user } = useShop();
  const router = useRouter();
  const pathname = usePathname();
  const activeLabel = primaryNav.find((item) => item.href === pathname)?.label ?? "";

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((product) => product.bestSeller).slice(0, 4);
    return products
      .filter((product) =>
        [product.name, product.brand, product.category].some((value) =>
          value.toLowerCase().includes(q),
        ),
      )
      .slice(0, 5);
  }, [query]);

  function searchProducts(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    setOpen(false);
    setSearchActive(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <>
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2.5 text-center text-[11px] sm:px-6 sm:text-xs">
          <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
            <Truck className="h-4 w-4 shrink-0 text-gold" />
            <span>
              Free delivery above <strong className="font-extrabold">NPR 3,000</strong>
            </span>
            <span aria-hidden="true" className="text-primary-foreground/35">
              |
            </span>
            <span className="font-medium text-primary-foreground/85">
              A little more value, every day.
            </span>
          </p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-xl transition-shadow ${scrolled ? "shadow-card" : ""}`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-1 px-3 sm:gap-2 sm:px-6 lg:h-[84px] lg:gap-8">
          <button
            type="button"
            className="-ml-1 rounded-lg p-2 transition hover:bg-surface xl:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6 text-primary" />
          </button>
          <Logo />
          <form
            role="search"
            className="relative hidden min-w-0 flex-1 md:flex lg:mx-2"
            onSubmit={searchProducts}
            onFocus={() => setSearchActive(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setSearchActive(false);
            }}
          >
            <div className="flex h-12 w-full items-center rounded-xl border border-primary/45 bg-background pl-4 pr-1.5 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Search className="mr-3 h-4 w-4 shrink-0 text-primary" />
              <input
                aria-label="Search products"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchActive(false);
                }}
                placeholder="Search products, brands & more"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-extrabold text-primary-foreground transition hover:bg-navy"
              >
                Search
              </button>
            </div>
            {searchActive && (
              <div className="absolute inset-x-0 top-[calc(100%+0.75rem)] z-50 overflow-hidden rounded-2xl border border-border bg-background p-2 shadow-lift motion-safe:animate-[menu-enter_0.18s_ease-out]">
                <div className="flex items-center justify-between px-3 pb-2 pt-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                    {query.trim() ? "Matching products" : "Popular right now"}
                  </p>
                  <PackageSearch className="h-4 w-4 text-gold-dark" />
                </div>
                {suggestions.length ? (
                  suggestions.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.slug}`}
                      onClick={() => setSearchActive(false)}
                      className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-surface"
                    >
                      <FallbackImage
                        src={product.image}
                        alt=""
                        className="h-12 w-12 rounded-lg bg-surface object-cover mix-blend-multiply"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {product.category}
                        </span>
                      </span>
                      <span className="text-xs font-extrabold text-primary">
                        {formatNpr(product.price)}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    No close matches. Press Enter to search the full catalogue.
                  </p>
                )}
              </div>
            )}
          </form>
          <div className="ml-auto flex shrink-0 items-center gap-0.5 md:ml-0 lg:gap-3">
            <AccountMenu />
            <IconLink label="Wishlist" href="/wishlist" count={wishlist.length} tone="primary">
              <Heart className="h-5 w-5" />
            </IconLink>
            <IconLink label="Cart" href="/cart" count={cartCount}>
              <ShoppingBag className="h-5 w-5" />
            </IconLink>
          </div>
        </div>

        <form
          role="search"
          className="mx-4 mb-3 flex h-11 items-center rounded-xl border border-primary/45 bg-background py-1 pl-3 pr-1 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 md:hidden"
          onSubmit={searchProducts}
        >
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products and brands"
            className="ml-2 min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition hover:bg-navy"
          >
            Search
          </button>
        </form>

        <nav aria-label="Main navigation" className="hidden border-t border-border/70 xl:block">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-6">
            <div
              className="relative mr-3"
              onMouseLeave={() => setCatOpen(false)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCatOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setCatOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setCatOpen((value) => !value)}
                aria-expanded={catOpen}
                aria-controls="desktop-categories"
                className={`flex h-10 min-w-44 items-center gap-3 rounded-lg border px-4 text-[13px] font-bold transition ${catOpen ? "border-navy bg-navy text-primary-foreground" : "border-primary bg-primary text-primary-foreground hover:bg-navy"}`}
              >
                <Menu className="h-4 w-4" />
                All Categories
                <ChevronDown
                  className={`ml-auto h-3.5 w-3.5 transition-transform ${catOpen ? "rotate-180" : ""}`}
                />
              </button>
              {catOpen && (
                <div
                  id="desktop-categories"
                  className="absolute left-0 top-full z-50 w-[580px] overflow-hidden rounded-2xl border border-border bg-background shadow-lift motion-safe:animate-[menu-enter_0.18s_ease-out]"
                >
                  <div className="grid grid-cols-2 gap-1 p-3">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/category/${category.slug}`}
                        onClick={() => setCatOpen(false)}
                        className="group flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-surface"
                      >
                        <FallbackImage
                          src={category.image}
                          alt=""
                          className="h-11 w-11 rounded-lg bg-surface object-cover mix-blend-multiply"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold group-hover:text-primary">
                            {category.name}
                          </span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {primaryNav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={activeLabel === item.label ? "page" : undefined}
                className={`${navLinkBase} ${activeLabel === item.label ? navLinkActive : navLinkIdle}`}
              >
                {item.label}
              </Link>
            ))}

            <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />

            {categories.map((category) => {
              const active = pathname === `/category/${category.slug}`;
              return (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 text-[11px] font-bold transition ${active ? navLinkActive : navLinkIdle}`}
                >
                  {category.name}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <button
            type="button"
            aria-label="Close menu overlay"
            className="absolute inset-0 bg-navy/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[88%] overflow-y-auto bg-background p-5 shadow-lift motion-safe:animate-[drawer-enter_0.25s_ease-out]">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-2 hover:bg-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-6 border-y border-border py-3 text-xs leading-5 text-muted-foreground">
              Quality everyday products, with clear NPR pricing.
            </p>
            <nav aria-label="Mobile navigation" className="mt-5 space-y-1">
              {primaryNav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={activeLabel === item.label ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-surface hover:text-primary ${activeLabel === item.label ? "bg-accent text-primary" : "text-foreground"}`}
                >
                  <item.icon className="h-4 w-4 text-primary" />
                  {item.label}
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              ))}
            </nav>
            <p className="mt-6 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-dark">
              Product categories
            </p>
            <div className="mt-2 space-y-1">
              {categories.map((category) => {
                const active = pathname === `/category/${category.slug}`;
                return (
                  <Link
                    key={category.slug}
                    href={`/category/${category.slug}`}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition hover:bg-surface ${active ? "bg-accent font-semibold text-primary" : ""}`}
                  >
                    {category.name}
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
            <Link
              href={user ? "/profile" : "/login"}
              onClick={() => setOpen(false)}
              className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              <User className="h-4 w-4" />
              {user ? `Hi, ${getFirstName(user.fullName)}` : "Login / Register"}
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}

function IconLink({
  label,
  count,
  href,
  tone,
  children,
}: {
  label: string;
  count?: number;
  href: string;
  tone?: "primary";
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`relative flex flex-col items-center gap-1.5 rounded-xl border p-1.5 text-primary sm:p-2 transition hover:bg-secondary lg:min-w-14 ${tone === "primary" && count ? "border-primary" : "border-transparent"}`}
    >
      {children}
      <span className="hidden text-[10px] font-bold text-muted-foreground lg:block">{label}</span>
      {count ? (
        <span
          className={`absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-extrabold ring-2 ring-background motion-safe:animate-[badge-pop_0.2s_ease-out] ${tone === "primary" ? "bg-red-600 text-white" : "bg-destructive text-destructive-foreground"}`}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
