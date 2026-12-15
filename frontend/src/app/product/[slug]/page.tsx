import type { Metadata } from "next";
import { EmptyState } from "@/components/common/Shared";
import { ProductDetail } from "@/components/product/ProductDetail";
import { getProduct } from "@/data/catalog";

type ProductParams = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<ProductParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "Explore products at The Digital Pasal.",
    };
  }

  const images = product.image.startsWith("https://") ? [product.image] : undefined;

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      type: "website",
      title: `${product.name} | The Digital Pasal`,
      description: product.description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      images,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<ProductParams> }) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    return (
      <div className="py-16">
        <EmptyState
          title="Product not found"
          description="This product may have moved or is no longer part of the mock catalogue."
          action="Browse all products"
        />
      </div>
    );
  }

  return <ProductDetail product={product} />;
}
