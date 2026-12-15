import type { Metadata } from "next";
import { PageHeader } from "@/components/common/Shared";
import { ProductListing } from "@/components/product/ProductListing";
import { parseListingSearch, type RawSearchParams } from "@/lib/listing";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse and filter quality electronics, fashion, home, beauty, sports and accessories with prices in NPR.",
  openGraph: {
    type: "website",
    title: "Shop All Products | The Digital Pasal",
    description: "Find your next everyday favourite across six carefully selected categories.",
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const search = parseListingSearch(await searchParams);
  const title = search.deals
    ? "Special Offers"
    : search.newArrival
      ? "New Arrivals"
      : search.bestSeller
        ? "Best Sellers"
        : "Shop All Products";

  return (
    <>
      <PageHeader
        title={title}
        description="Search, compare and filter our complete mock catalogue. All prices are shown in Nepali rupees."
      />
      <ProductListing search={search} basePath="/shop" />
    </>
  );
}
