import type { Metadata } from "next";
import { ShippingPage } from "@/components/pages/ShippingPage";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Sample standard and express delivery charges and estimates across Nepal.",
};

export default function Page() {
  return <ShippingPage />;
}
