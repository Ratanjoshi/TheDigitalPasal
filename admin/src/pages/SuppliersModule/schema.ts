import { z } from "zod";
import {
  normalizePhoneDigits,
  optionalPhoneSchema,
} from "@/utils/phoneValidation";

export const SupplierFilterSchema = z.object({
  name: z.string().optional().nullable(),
  supplier_code: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  contact_number: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  pan_vat_number: z.string().optional().nullable(),
  contact_person: z.string().optional().nullable(),
});

export const SupplierSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
  supplier_code: z
    .string()
    .min(2, "Supplier code must be at least 2 characters")
    .regex(
      /^[A-Za-z][A-Za-z0-9]*$/,
      "Supplier code must start with a letter and contain only alphanumeric characters",
    )
    .optional(),
  address: z.string().optional().nullable(),
  contact_number: optionalPhoneSchema,
  email: z.preprocess((val) => {
    if (val === "" || val === undefined) return null;
    return val;
  }, z.string().email("Email must be a valid email address").nullable().optional()),
  pan_vat_number: z.string().optional().nullable(),
  contact_person: z.string().optional().nullable(),
});

export type SupplierFilterType = z.infer<typeof SupplierFilterSchema>;

export { normalizePhoneDigits };
