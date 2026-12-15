/** e.g. partially_paid → Partially Paid */
export function formatPaymentStatus(status?: string | null): string {
  if (!status) return "—";
  return status
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
