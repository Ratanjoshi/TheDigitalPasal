import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

const barcodeSchema = z
  .string()
  .max(64, "Barcode is too long")
  .regex(
    /^[A-Za-z0-9_-]*$/,
    "Use only letters, numbers, hyphens, and underscores",
  )
  .optional()
  .or(z.literal(""));

export const VariantSchema = z.object({
  name: z.string().min(1, "Size is required"),
  barcode: barcodeSchema,
  price: z.coerce
    .number({ message: "Price must be a number" })
    .positive("Price must be greater than 0"),
  quantity: z.coerce
    .number({ message: "Quantity must be a number" })
    .int()
    .min(0, "Quantity cannot be negative")
    .optional(),
});

export const ProductSchema = z
  .object({
    productCode: z
      .string()
      .min(1, "Product code is required")
      .max(100, "Product code is too long")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Use only letters, numbers, hyphens, and underscores",
      ),
    barcode: barcodeSchema,
    name: z.string().min(1, "Product name is required"),
    description: optionalDescriptionSchema,
    productCategoryId: z.coerce
      .number()
      .min(1, "Product category is required"),
    mediaArr: z
      .array(z.string().min(1, "Each Image URL must be valid"))
      .optional()
      .default([]),
    addons: z.array(z.coerce.number()).optional().default([]),
    hasVariant: z.boolean().default(false),
    price: z.coerce
      .number({ message: "Price must be a number" })
      .min(0, "Price cannot be negative")
      .optional(),
    quantity: z.coerce
      .number({ message: "Quantity must be a number" })
      .int()
      .min(0, "Quantity cannot be negative")
      .optional(),
    variants: z.array(VariantSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.hasVariant) {
      if (data.price === undefined || data.price <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Price must be greater than 0 when variants are disabled",
          path: ["price"],
        });
      }
      if (data.quantity === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Quantity is required",
          path: ["quantity"],
        });
      }
      if (data.variants && data.variants.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Variants must be empty when variants are disabled",
          path: ["variants"],
        });
      }
    } else {
      if (!data.variants || data.variants.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "At least one variant is required when variants are enabled",
          path: ["variants"],
        });
      }
      if (data.price !== 0 && data.price !== undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Price must be 0 when variants are enabled",
          path: ["price"],
        });
      }
    }
  });
