import { z } from "zod";
import { optionalDescriptionSchema } from "@/utils/optionalDescription";

const emptyToZero = (value: unknown) =>
  value === "" ||
  value === null ||
  value === undefined ||
  (typeof value === "number" && Number.isNaN(value))
    ? 0
    : value;

// Base common fields
const BaseAccount = z.object({
  accountName: z.string().min(1, "Account Name is required"),
  accountType: z.enum(["cash", "bank", "wallet"], {
    required_error: "Account Type is required",
  }),

  openingBalance: z.preprocess(
    emptyToZero,
    z.coerce.number().min(0, "Opening Balance must be 0 or more"),
  ),
  description: optionalDescriptionSchema,
  status: z
    .enum(["active", "inactive"], {
      required_error: "Status is required",
    })
    .default("active"),
});

const CashAccount = BaseAccount.extend({
  accountType: z.literal("cash"),
  isPrimaryBank: z.boolean().default(false),
  bankAccountNumber: z.string().optional(),
  walletAccountName: z.string().optional(),
  walletId: z.string().optional(),
});

const BankAccount = BaseAccount.extend({
  accountType: z.literal("bank"),
  isPrimaryBank: z.boolean().default(false),
  bankAccountNumber: z.string().min(1, "Bank Account Number is required"),
  qrType: z.enum(["static", "dynamic"]).default("static"),
  staticQrUrl: z.string().optional(),
  walletAccountName: z.string().optional(),
  walletId: z.string().optional(),
});

const WalletAccount = BaseAccount.extend({
  accountType: z.literal("wallet"),
  walletAccountName: z.string().min(1, "Wallet Account Name is required"),
  walletId: z.string().min(1, "Wallet ID is required"),
  staticQrUrl: z.string().min(1, "Static QR URL is required"),
  bankAccountNumber: z.string().optional(),
});

const AccountFilter = z.object({
  name: z.string().trim().optional(),
  accountType: z.preprocess(
    (val) => (val === "" || val == null ? undefined : val),
    z.enum(["cash", "bank", "wallet"]).optional(),
  ),
});

export const AccountSchema = z
  .discriminatedUnion("accountType", [
    CashAccount,
    BankAccount,
    WalletAccount,
  ])
  .superRefine((data, ctx) => {
    if (
      data.accountType === "bank" &&
      data.qrType === "static" &&
      !data.staticQrUrl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Static QR is required",
        path: ["staticQrUrl"],
      });
    }
  });
export const AccountFilterSchema = AccountFilter;
