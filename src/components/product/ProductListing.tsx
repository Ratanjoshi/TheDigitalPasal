"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { products } from "@/data/catalog";
import { paginate } from "@/lib/pagination";
import {
  buildListingHref,
  validateListingSearch,
  type ListingSearch,
  type ListingSearchPatch,
} from "@/lib/listing";
import { FilterPanel } from "@/components/product/FilterPanel";
import { ProductCard } from "@/components/product/ProductCard";
import { Pagination } from "@/components/common/Pagination";
import { EmptyState } from "@/components/common/Shared";

export function ProductListing({
  search,
  basePath,
  lockedCategory,
}: {
  search: ListingSearch;
  basePath: string;
  lockedCategory?: string | undefined;
}) {
  const router = useRouter();
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState(search.q ?? "");
  const resultsRef = useRef<HTMLDivElement>(null);
  const previousPage = useRef(search.page ?? 1);

  useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  const filtered = useMemo(() => {
    const q = search.q?.trim().toLowerCase();
    const result = products.filter((product) => {
      if (lockedCategory && product.categorySlug !== lockedCategory) return false;
      if (!lockedCategory && search.category && product.categorySlug !== search.category)
        return false;
      if (
        q &&
        ![product.name, product.description, product.category, product.brand].some((text) =>
          text.toLowerCase().includes(q),
        )
      )
        return false;
      if (search.min !== undefined && product.price < search.min) return false;
      if (search.max !== undefined && product.price > search.max) return false;
      if (search.rating !== undefined && product.rating < search.rating) return false;
      if (search.stock && product.stock === 0) return false;
      if (search.deals && !product.oldPrice) return false;
      if (search.newArrival && !product.newArrival) return false;
      if (search.bestSeller && !product.bestSeller) return false;
      return true;
    });
    return [...result].sort((a, b) => {
      switch (search.sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "newest":
          return b.createdAt.localeCompare(a.createdAt);
        case "rating":
          return b.rating - a.rating;
        default:
          return Number(b.featured) - Number(a.featured) || b.reviews - a.reviews;
      }
    });
  }, [search, lockedCategory]);

  const pagination = useMemo(() => paginate(filtered, search.page ?? 1), [filtered, search.page]);

  useEffect(() => {
    if (previousPage.current !== pagination.currentPage) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      previousPage.current = pagination.currentPage;
    }
  }, [pagination.currentPage]);

  // Writes a new listing state to the URL. The page re-renders on the server with it.
  function commit(patch: ListingSearchPatch) {
    const next = validateListingSearch({ ...search, ...patch });
    router.replace(buildListingHref(basePath, next), { scroll: false });
  }

  function updateFilters(patch: ListingSearchPatch) {
    commit({ ...patch, page: undefined });
  }

  function changePage(page: number) {
    commit({ page: page === 1 ? undefined : page });
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    updateFilters({ q: query.trim() || undefined });
  }

  function clearFilters() {
    updateFilters({
      q: lockedCategory ? search.q : undefined,
      category: undefined,
      min: undefined,
      max: undefined,
      rating: undefined,
      stock: undefined,
      deals: undefined,
      newArrival: undefined,
      bestSeller: undefined,
      sort: undefined,
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <form
        role="search"
        onSubmit={submitSearch}
        className="mx-auto mb-8 flex w-full max-w-2xl items-center rounded-full border border-primary/40 bg-background p-1.5 pl-4 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10"
      >
        <Search className="h-4 w-4 text-primary" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search this catalogue"
          placeholder="Search by product, brand or category"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-navy"
        >
          Search
        </button>
      </form>

      <div className="grid items-start gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="sticky top-36 hidden max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl border border-border bg-background p-5 lg:block">
          <FilterPanel
            search={search}
            onChange={updateFilters}
            lockedCategory={lockedCategory}
            id="desktop"
          />
        </aside>

        <div ref={resultsRef} className="scroll-mt-44">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div aria-live="polite" className="text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "product" : "products"} found
              </p>
              {filtered.length > 0 && (
                <p className="mt-1 text-xs">
                  Showing {pagination.start}–{pagination.end} of {filtered.length}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <label className="relative">
                <span className="sr-only">Sort products</span>
                <select
                  value={search.sort ?? "featured"}
                  onChange={(event) =>
                    updateFilters({ sort: event.target.value as ListingSearch["sort"] })
                  }
                  className="h-10 appearance-none rounded-lg border border-border bg-background py-0 pl-3 pr-9 text-sm outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                  <option value="rating">Highest Rated</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4" />
              </label>
            </div>
          </div>

          {filtered.length ? (
            <>
              <div
                key={pagination.currentPage}
                className="grid grid-cols-2 gap-3 motion-safe:animate-[page-enter_0.3s_ease-out] sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
              >
                {pagination.items.map((product) => (
                  <ProductCard key={product.id} p={product} />
                ))}
              </div>
              <Pagination
                currentPage={pagination.currentPage}
                pageCount={pagination.pageCount}
                onChange={changePage}
              />
            </>
          ) : (
            <EmptyState
              icon={<Search className="h-7 w-7" />}
              title="No products match"
              description="Try a broader search, a different price range or clear your filters."
              action="Clear all filters"
              to="/shop"
            />
          )}

          {filtered.length === 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mx-auto mt-4 block text-sm font-semibold text-primary underline"
            >
              Clear filters on this page
            </button>
          )}
        </div>
      </div>

      {filterOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setFilterOpen(false)}
            aria-label="Close filter overlay"
          />
          <aside className="absolute inset-y-0 right-0 w-80 max-w-[90%] overflow-y-auto bg-background p-5 shadow-lift motion-safe:animate-[filter-enter_0.25s_ease-out]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                <Filter className="h-5 w-5" />
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
                className="p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterPanel
              search={search}
              onChange={updateFilters}
              lockedCategory={lockedCategory}
              id="mobile"
            />
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground"
            >
              Show {filtered.length} products
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
