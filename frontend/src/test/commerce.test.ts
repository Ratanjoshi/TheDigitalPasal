import { describe, expect, it } from "vitest";
import {
  calculateTotals,
  clampQuantity,
  isValidEmail,
  isValidPassword,
  isValidPhone,
} from "@/lib/commerce";

describe("storefront commerce rules", () => {
  it("makes standard delivery free at exactly NPR 3,000 after discount", () => {
    const result = calculateTotals([{ price: 3000, oldPrice: 4000, quantity: 1 }]);
    expect(result).toEqual({ subtotal: 4000, discount: 1000, shipping: 0, total: 3000 });
  });

  it("charges NPR 250 for standard delivery below NPR 3,000", () => {
    expect(calculateTotals([{ price: 2999, quantity: 1 }])).toEqual({
      subtotal: 2999,
      discount: 0,
      shipping: 250,
      total: 3249,
    });
  });

  it("charges NPR 650 for express delivery regardless of threshold", () => {
    expect(calculateTotals([{ price: 5000, quantity: 1 }], "express").shipping).toBe(650);
  });

  it("does not allow quantity above available stock", () => {
    expect(clampQuantity(12, 4)).toBe(4);
    expect(clampQuantity(0, 4)).toBe(1);
    expect(clampQuantity(1, 0)).toBe(0);
  });

  it("validates checkout email and Nepali phone formats", () => {
    expect(isValidEmail("shopper@example.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidPhone("9841234567")).toBe(true);
    expect(isValidPhone("+977 9841234567")).toBe(true);
    expect(isValidPhone("123")).toBe(false);
  });

  it("requires demo passwords to have eight characters, a letter and a number", () => {
    expect(isValidPassword("digital1")).toBe(true);
    expect(isValidPassword("password")).toBe(false);
    expect(isValidPassword("short1")).toBe(false);
  });
});
