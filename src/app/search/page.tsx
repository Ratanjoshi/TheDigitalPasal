import type { Metadata } from "next";
import { PageHeader } from "@/components/common/Shared";
import { ProductListing } from "@/components/product/ProductListing";
import { parseListingSearch, type RawSearchParams } from "@/lib/listing";

export const metadata: Metadata = {
  title: "Search Products",
  description: "Search products, brands and categories at The Digital Pasal.",
  openGraph: {
    type: "website",
    title: "Search Products | The Digital Pasal",
    description: "Search the complete Digital Pasal mock catalogue.",
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const search = parseListingSearch(await searchParams);

  return (
    <>
      <PageHeader
        title={search.q ? `Results for “${search.q}”` : "Search Products"}
        description="Search matches product names, descriptions, brands and categories."
      />
      <ProductListing search={search} basePath="/search" />
    </>
  );
}
