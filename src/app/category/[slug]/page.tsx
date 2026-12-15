import type { Metadata } from "next";
import { PageHeader, EmptyState } from "@/components/common/Shared";
import { ProductListing } from "@/components/product/ProductListing";
import { getCategory } from "@/data/catalog";
import { parseListingSearch, type RawSearchParams } from "@/lib/listing";

type CategoryParams = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<CategoryParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  const title = category ? `Shop ${category.name}` : "Category Not Found";
  const description = category?.description ?? "Browse The Digital Pasal categories.";

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title: `${title} | The Digital Pasal`,
      description,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<CategoryParams>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const search = parseListingSearch(await searchParams);
  const category = getCategory(slug);

  if (!category) {
    return (
      <div className="py-16">
        <EmptyState
          title="Category not found"
          description="This category does not exist. Explore the complete catalogue instead."
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={category.name}
        description={category.description}
        crumbs={[{ label: "Shop", to: "/shop" }, { label: category.name }]}
      />
      <ProductListing
        search={search}
        basePath={`/category/${slug}`}
        lockedCategory={slug}
      />
    </>
  );
}
