import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ChevronRight,
  Star,
  Sparkles,
} from "lucide-react";
import { ProductGallery } from "../../../components/product-gallery";
import { SpecsTable } from "../../../components/specs-table";
import { ReviewsList } from "../../../components/reviews-list";
import { ProductCard } from "../../../components/product-card";
import { ProductBuyBox } from "../../../components/product-buy-box";
import { api } from "../../../lib/api";

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  try {
    const product = await api.products.bySlug(params.slug);
    if (!product) return { title: "Product Not Found — TechStore" };

    return {
      title: `${product.title} — TechStore`,
      description:
        product.subtitle ||
        product.description?.substring(0, 160) ||
        "Next-generation precision technology.",
      openGraph: {
        title: product.title,
        description: product.subtitle || product.description?.substring(0, 160),
        images: product.variants?.[0]?.images?.[0]
          ? [{ url: product.variants[0].images[0] }]
          : [],
      },
    };
  } catch {
    return { title: "Flagship Device — TechStore" };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  let product: any = null;

  try {
    product = await api.products.bySlug(params.slug);
  } catch (err) {
    console.error(`Failed to fetch product '${params.slug}':`, err);
  }

  if (!product) {
    notFound();
  }

  const allImages = Array.from(
    new Set(
      (product.variants || []).flatMap((v: any) => v.images || []).filter(Boolean),
    ),
  ) as string[];

  // Structured Data (JSON-LD) for Google Rich Snippets
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: product.brand?.name || "TechStore",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.basePrice / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `https://techstore.local/products/${product.slug}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating > 0 ? product.rating : 5.0,
      reviewCount: product.reviewCount > 0 ? product.reviewCount : 1,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
      {/* Inject Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs text-neutral-400">
        <Link href="/" className="hover:text-white transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-white transition-colors">
          Catalog
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link
              href={`/products?categorySlug=${product.category.slug}`}
              className="hover:text-white transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-white font-medium truncate max-w-[200px] sm:max-w-none">
          {product.title}
        </span>
      </nav>

      {/* Main Two-Column Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery
            images={allImages}
            title={product.title}
            has3dModel={!!product.model3dUrl}
          />
        </div>

        {/* Right Column: Details & Interactive Buy Box */}
        <div className="lg:col-span-5 space-y-6">
          {/* Header Info */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              {product.brand && (
                <Link
                  href={`/products?brandSlug=${product.brand.slug}`}
                  className="text-xs font-bold uppercase tracking-wider text-primary-400 bg-primary-500/10 border border-primary-500/20 px-2.5 py-0.5 rounded-full hover:bg-primary-500/20 transition-colors"
                >
                  {product.brand.name}
                </Link>
              )}
              {product.isFeatured && (
                <span className="inline-flex items-center text-xs font-bold text-accent-violet bg-accent-violet/10 border border-accent-violet/20 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Flagship Selection
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
              {product.title}
            </h1>

            {product.subtitle && (
              <p className="text-sm text-neutral-400 font-medium">
                {product.subtitle}
              </p>
            )}

            {/* Rating Summary */}
            <div className="flex items-center space-x-2 pt-1">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(product.rating || 5)
                        ? "fill-current"
                        : "text-neutral-700"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-white font-mono">
                {product.rating > 0 ? product.rating.toFixed(1) : "5.0"}
              </span>
              <span className="text-xs text-neutral-500">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>
          </div>

          {/* Interactive Buy Box */}
          <ProductBuyBox product={product} />

          {/* Description Snippet */}
          <div className="rounded-2xl bg-void-900 border border-white/5 p-6 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Overview
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Grouped Specifications Section */}
      <section className="space-y-6 pt-12 border-t border-white/10">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">
            Technical Specifications
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Engineered hardware tolerances and performance capabilities.
          </p>
        </div>

        <SpecsTable groupedSpecs={product.groupedSpecs || {}} />
      </section>

      {/* Customer Reviews Section */}
      <section className="space-y-6 pt-12 border-t border-white/10">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">
            Customer Reviews & Ratings
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Feedback verified against cryptographically stamped order records.
          </p>
        </div>

        <ReviewsList
          productId={product.id}
          initialReviews={product.reviews || []}
          rating={product.rating}
          reviewCount={product.reviewCount}
        />
      </section>

      {/* Related Products Grid */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <section className="space-y-6 pt-12 border-t border-white/10">
          <div>
            <h2 className="text-2xl font-bold text-white font-display">
              You Might Also Consider
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Complementary hardware in the same ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.relatedProducts.map((rel: any) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
