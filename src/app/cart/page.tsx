import type { Metadata } from "next";
import { CartPage } from "@/components/pages/CartPage";

export const metadata: Metadata = {
  title: "Your Shopping Cart",
  description: "Review quantities, discounts, delivery and your NPR total.",
};

export default function Page() {
  return <CartPage />;
}
