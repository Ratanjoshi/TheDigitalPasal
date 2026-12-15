import { describe, expect, it } from "vitest";
import { paginate, PRODUCTS_PER_PAGE } from "@/lib/pagination";

const catalogue = Array.from({ length: 24 }, (_, index) => index + 1);

describe("catalogue pagination", () => {
  it("shows eight products per page", () => {
    expect(PRODUCTS_PER_PAGE).toBe(8);
    expect(paginate(catalogue).items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("returns the second page and its visible range", () => {
    const result = paginate(catalogue, 2);
    expect(result.items).toEqual([9, 10, 11, 12, 13, 14, 15, 16]);
    expect(result.start).toBe(9);
    expect(result.end).toBe(16);
    expect(result.pageCount).toBe(3);
  });

  it("clamps out-of-range pages to valid pages", () => {
    expect(paginate(catalogue, 99).currentPage).toBe(3);
    expect(paginate(catalogue, 0).currentPage).toBe(1);
  });
});
