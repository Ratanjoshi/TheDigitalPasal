import { z } from "zod";
import {
  optionalMobilePrefixSchema,
  optionalMobileSchema,
} from "@/utils/phoneValidation";

// A regex pattern for validating a basic email format
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const UserSchema = z.object({
  username: z.string().trim().min(1, "Username is Required"),
  email: z
    .string()
    .trim()
    .min(1, "Email is Required")
    .regex(emailRegex, "Please enter a valid email address"),
  firstName: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1, "First Name is Required").optional(),
  ),
  lastName: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1, "Last Name is Required").optional(),
  ),
  mobileNo: optionalMobileSchema,
  roleId: z
    .union([
      z.string().trim().min(1, "Role is Required"),
      z.number().positive("Role ID must be a positive number"),
    ])
    .optional(),
  gender: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1, "Gender is Required").optional(),
  ),
  mobilePrefix: optionalMobilePrefixSchema,
});

export const SecuritySchema = z.object({
  newPassword: z.string().trim(),
  confirmPassword: z.string().trim(),
});
