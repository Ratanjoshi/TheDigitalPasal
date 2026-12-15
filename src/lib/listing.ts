// Search state for the product listing. It lives in the URL, so every filter,
// sort and page is shareable and survives a refresh.

export type ListingSort = "featured" | "price-asc" | "price-desc" | "newest" | "rating";

export type ListingSearch = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  rating?: number;
  stock?: boolean;
  sort?: ListingSort;
  deals?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
  page?: number;
};

export type ListingSearchPatch = { [K in keyof ListingSearch]?: ListingSearch[K] | undefined };

/** Shape of the `searchParams` object Next.js passes to pages. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

export function validateListingSearch(input: Record<string, unknown>): ListingSearch {
  const number = (value: unknown) =>
    value !== undefined && value !== "" && Number.isFinite(Number(value))
      ? Number(value)
      : undefined;
  const min = number(input["min"]);
  const max = number(input["max"]);
  const rating = number(input["rating"]);
  const rawPage = number(input["page"]);
  const page = rawPage !== undefined && rawPage >= 1 ? Math.floor(rawPage) : undefined;
  const sort = ["featured", "price-asc", "price-desc", "newest", "rating"].includes(
    String(input["sort"]),
  )
    ? (input["sort"] as ListingSort)
    : undefined;
  return {
    ...(typeof input["q"] === "string" && input["q"] ? { q: input["q"] } : {}),
    ...(typeof input["category"] === "string" && input["category"]
      ? { category: input["category"] }
      : {}),
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(rating !== undefined ? { rating } : {}),
    ...(input["stock"] === true || input["stock"] === "true" ? { stock: true } : {}),
    ...(sort ? { sort } : {}),
    ...(input["deals"] === true || input["deals"] === "true" ? { deals: true } : {}),
    ...(input["newArrival"] === true || input["newArrival"] === "true" ? { newArrival: true } : {}),
    ...(input["bestSeller"] === true || input["bestSeller"] === "true" ? { bestSeller: true } : {}),
    ...(page !== undefined ? { page } : {}),
  };
}

/** Reads the listing state from Next.js `searchParams`. */
export function parseListingSearch(raw: RawSearchParams): ListingSearch {
  const flat: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    flat[key] = Array.isArray(value) ? value[0] : value;
  }
  return validateListingSearch(flat);
}

/** Builds the URL for a listing state, e.g. /shop?sort=price-asc&page=2. */
export function buildListingHref(basePath: string, search: ListingSearch): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || value === false || value === "") continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}
