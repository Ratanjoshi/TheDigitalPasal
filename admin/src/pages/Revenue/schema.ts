import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  value === "" ||
  value === null ||
  value === undefined ||
  (typeof value === "number" && Number.isNaN(value))
    ? undefined
    : value;

export const RevenueSchema = z.object({
  amount: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({
        required_error: "Amount is required",
        invalid_type_error: "Amount is required",
      })
      .positive("Amount must be greater than 0"),
  ),
  paymentMethod: z.enum(["cash", "card", "online"], {
    required_error: "Payment method is required",
  }),
  cash_or_credit: z.enum(["cash", "credit"], {
    required_error: "Cash or Credit is required",
  }),
  accountId: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({
        required_error: "Account is required",
        invalid_type_error: "Account is required",
      })
      .int("Account is required")
      .positive("Account is required"),
  ),
  remarks: z.string().optional().default(""),
});
