export const PRODUCTS_PER_PAGE = 8;

export type PaginationResult<T> = {
  items: T[];
  currentPage: number;
  pageCount: number;
  start: number;
  end: number;
};

export function paginate<T>(
  allItems: T[],
  requestedPage = 1,
  perPage = PRODUCTS_PER_PAGE,
): PaginationResult<T> {
  const pageCount = Math.max(1, Math.ceil(allItems.length / perPage));
  const parsedPage = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1;
  const currentPage = Math.min(pageCount, Math.max(1, parsedPage));
  const startIndex = (currentPage - 1) * perPage;
  const items = allItems.slice(startIndex, startIndex + perPage);

  return {
    items,
    currentPage,
    pageCount,
    start: allItems.length ? startIndex + 1 : 0,
    end: Math.min(startIndex + perPage, allItems.length),
  };
}
