export type DeliveryMethod = "standard" | "express";

export type PricedItem = {
  price: number;
  oldPrice?: number;
  quantity: number;
};

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export const FREE_DELIVERY_THRESHOLD = 3000;
export const STANDARD_DELIVERY_FEE = 250;
export const EXPRESS_DELIVERY_FEE = 650;

export function calculateTotals(
  items: PricedItem[],
  delivery: DeliveryMethod = "standard",
): Totals {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.oldPrice ?? item.price) * item.quantity,
    0,
  );
  const discount = items.reduce(
    (sum, item) => sum + Math.max(0, (item.oldPrice ?? item.price) - item.price) * item.quantity,
    0,
  );
  const payable = subtotal - discount;
  const shipping =
    items.length === 0
      ? 0
      : delivery === "express"
        ? EXPRESS_DELIVERY_FEE
        : payable >= FREE_DELIVERY_THRESHOLD
          ? 0
          : STANDARD_DELIVERY_FEE;
  return { subtotal, discount, shipping, total: payable + shipping };
}

export function clampQuantity(requested: number, stock: number) {
  if (!Number.isFinite(requested) || stock <= 0) return 0;
  return Math.min(stock, Math.max(1, Math.floor(requested)));
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string) {
  return /^(?:\+977[- ]?)?(?:9\d{9}|0\d{8,9})$/.test(phone.trim());
}

export function isValidPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}
