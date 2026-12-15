export const PRODUCT_SEARCH_FETCH_LIMIT = 500;

export function filterProductsBySearch<T extends { name?: string; productCode?: string }>(
  products: T[],
  term: string,
): T[] {
  const query = term.trim();
  if (!query) return products;

  const lower = query.toLowerCase();
  const upper = query.toUpperCase();

  return products.filter(
    (product) =>
      product.name?.toLowerCase().includes(lower) ||
      String(product.productCode || "").toUpperCase().includes(upper),
  );
}

export function paginateItems<T>(items: T[], page: number, limit: number): T[] {
  const start = (page - 1) * limit;
  return items.slice(start, start + limit);
}
