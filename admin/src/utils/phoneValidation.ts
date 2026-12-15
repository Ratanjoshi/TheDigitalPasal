import { z } from "zod";

export const MOBILE_DIGIT_COUNT = 10;
export const mobileDigitsRegex = new RegExp(`^[0-9]{${MOBILE_DIGIT_COUNT}}$`);

/** Strip non-digits and optionally cap length. */
export const normalizePhoneDigits = (
  value: unknown,
  maxLength = MOBILE_DIGIT_COUNT,
) => {
  if (value === "" || value === undefined || value === null) return "";
  return String(value).replace(/\D/g, "").slice(0, maxLength);
};

/** Allow leading + then digits for country prefixes (e.g. +977). */
export const normalizeMobilePrefix = (value: unknown, maxLength = 5) => {
  if (value === "" || value === undefined || value === null) return "";
  const raw = String(value).trim();
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/\D/g, "").slice(0, hasPlus ? maxLength - 1 : maxLength);
  return hasPlus ? `+${digits}` : digits;
};

export const requiredMobileSchema = z.preprocess(
  (value) => normalizePhoneDigits(value),
  z
    .string()
    .min(1, "Mobile number is required")
    .regex(mobileDigitsRegex, "Enter a valid 10-digit mobile number"),
);

export const optionalMobileSchema = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) return undefined;
  return normalizePhoneDigits(value);
}, z
  .string()
  .regex(mobileDigitsRegex, "Enter a valid 10-digit mobile number")
  .optional());

export const requiredPhoneSchema = z.preprocess(
  (value) => normalizePhoneDigits(value),
  z
    .string()
    .min(1, "Phone number is required")
    .regex(mobileDigitsRegex, "Enter a valid 10-digit phone number"),
);

/** Company / general phones: digits only, 7–15 length. */
export const requiredFlexiblePhoneSchema = z.preprocess(
  (value) => normalizePhoneDigits(value, 15),
  z
    .string()
    .min(7, "Enter a valid phone number")
    .max(15, "Phone number is too long")
    .regex(/^[0-9]+$/, "Phone number must contain digits only"),
);

export const optionalPhoneSchema = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) return undefined;
  return normalizePhoneDigits(value);
}, z
  .string()
  .regex(mobileDigitsRegex, "Enter a valid 10-digit phone number")
  .optional());

export const mobilePrefixSchema = z.preprocess(
  (value) => normalizeMobilePrefix(value),
  z
    .string()
    .min(1, "Mobile prefix is required")
    .regex(/^\+?[0-9]{1,4}$/, "Enter a valid mobile prefix (e.g. +977)"),
);

export const optionalMobilePrefixSchema = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) return undefined;
  return normalizeMobilePrefix(value);
}, z
  .string()
  .regex(/^\+?[0-9]{1,4}$/, "Enter a valid mobile prefix (e.g. +977)")
  .optional());
