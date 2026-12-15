import type { Metadata } from "next";
import { WishlistPage } from "@/components/pages/WishlistPage";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description: "Review saved products, check stock and add favourites to your cart.",
};

export default function Page() {
  return <WishlistPage />;
}
