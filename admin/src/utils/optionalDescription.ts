import { z } from "zod";

/** Optional description — allows empty string; omit from API payloads when blank. */
export const optionalDescriptionSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""));

export function stripEmptyDescription<T extends { description?: string }>(
  body: T,
): T {
  if (!body.description?.trim()) {
    const next = { ...body };
    delete next.description;
    return next;
  }
  return body;
}
