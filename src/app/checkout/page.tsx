import type { Metadata } from "next";
import { CheckoutPage } from "@/components/pages/CheckoutPage";

export const metadata: Metadata = {
  title: "Mock Checkout",
  description: "Complete the frontend demonstration checkout with delivery and cash-on-delivery options.",
};

export default function Page() {
  return <CheckoutPage />;
}
