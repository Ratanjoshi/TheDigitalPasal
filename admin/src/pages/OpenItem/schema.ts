import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

export const OpenItemSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    description: optionalDescriptionSchema,
    quantity: z.preprocess(
      (val) =>
        val === "" || val == null || (typeof val === "number" && Number.isNaN(val))
          ? undefined
          : val,
      z.coerce
        .number({ message: "Quantity must be a number" })
        .int()
        .min(1, "Quantity must be at least 1"),
    ),
    originalPrice: z.coerce
      .number({ message: "Original price must be a number" })
      .min(0, "Original price cannot be negative")
      .optional(),
    price: z.preprocess(
      (val) =>
        val === "" || val == null || (typeof val === "number" && Number.isNaN(val))
          ? undefined
          : val,
      z.coerce
        .number({ message: "Sale price must be a number" })
        .min(0, "Sale price cannot be negative")
        .optional(),
    ),
    departmentId: z.coerce
      .number({ message: "Department is required" })
      .min(1, "Please select a department"),
    stockStatus: z
      .enum(["in_stock", "out_of_stock", "low_stock"])
      .default("in_stock"),
    mediaArr: z
      .array(z.string().min(1, "Each Image URL must be valid"))
      .optional(),
  })
  .refine(
    (data) => {
      const original = Number(data.originalPrice ?? 0);
      const sale = Number(data.price ?? 0);
      if (original > 0 && sale > 0) {
        return original >= sale;
      }
      return true;
    },
    {
      message: "Original price must be greater than or equal to sale price",
      path: ["originalPrice"],
    },
  );

export function getOpenItemDiscountPercent(
  originalPrice?: number | string | null,
  salePrice?: number | string | null,
) {
  const original = Number(originalPrice) || 0;
  const sale = Number(salePrice) || 0;
  if (original <= 0 || sale <= 0 || original <= sale) return 0;
  return Math.round(((original - sale) / original) * 100);
}

export function hasOpenItemDiscount(
  originalPrice?: number | string | null,
  salePrice?: number | string | null,
) {
  const original = Number(originalPrice) || 0;
  const sale = Number(salePrice) || 0;
  return original > 0 && sale > 0 && original > sale;
}
