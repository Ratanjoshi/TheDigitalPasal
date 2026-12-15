import { z } from "zod";
import {
  normalizePhoneDigits,
  requiredMobileSchema,
} from "@/utils/phoneValidation";

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const CustomerFilterSchema = z.object({
  firstName: z.string().optional(),
  email: z.string().optional(),
  userType: z.string().optional(),
  createdAt: z.date().optional(),
});

export const CustomerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(100, "First name is too long"),
  lastName: z
    .string()
    .trim()
    .max(100, "Last name is too long")
    .optional()
    .or(z.literal("")),
  email: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .regex(emailRegex, "Please enter a valid email address")
      .optional(),
  ),
  mobileNo: requiredMobileSchema,
  createdAt: z.date().optional(),
});

export type CustomerFilterType = z.infer<typeof CustomerFilterSchema>;
export type CustomerFormType = z.infer<typeof CustomerSchema>;

export { normalizePhoneDigits };
