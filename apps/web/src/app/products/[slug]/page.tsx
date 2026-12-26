import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Star } from "lucide-react";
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
    if (!product) return { title: "Product Not Found — TECHSTORE" };

    return {
      title: `${product.title} — TECHSTORE`,
      description:
        product.subtitle ||
        product.description?.substring(0, 160) ||
        "Curated hardware and personal electronics.",
      openGraph: {
        title: product.title,
        description: product.subtitle || product.description?.substring(0, 160),
        images: product.variants?.[0]?.images?.[0]
          ? [{ url: product.variants[0].images[0] }]
          : [],
      },
    };
  } catch {
    return { title: "Product — TECHSTORE" };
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-studio-ink-muted">
        <Link href="/" className="hover:text-studio-ink transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-studio-ink transition-colors">
          Catalog
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link
              href={`/products?categorySlug=${product.category.slug}`}
              className="hover:text-studio-ink transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-studio-ink font-medium truncate max-w-[220px] sm:max-w-none">
          {product.title}
        </span>
      </nav>

      {/* Main Two-Column Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7">
          <ProductGallery
            images={allImages}
            title={product.title}
            has3dModel={!!product.model3dUrl}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              {product.brand && (
                <Link
                  href={`/products?brandSlug=${product.brand.slug}`}
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider text-studio-ink-secondary hover:text-studio-ink transition-colors"
                >
                  {product.brand.name}
                </Link>
              )}
              {product.isFeatured && (
                <span className="font-mono text-[10px] uppercase tracking-wider text-studio-signal bg-[#fdf2ee] border border-[#f0c6c1] px-2 py-0.5 rounded-sm">
                  Editor Pick
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight leading-tight">
              {product.title}
            </h1>

            {product.subtitle && (
              <p className="text-sm text-studio-ink-secondary leading-relaxed">
                {product.subtitle}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <div className="flex text-studio-ink">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= Math.round(product.rating || 5)
                        ? "fill-studio-ink text-studio-ink"
                        : "text-studio-border-strong"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-xs font-semibold text-studio-ink tabular-nums">
                {product.rating > 0 ? product.rating.toFixed(1) : "5.0"}
              </span>
              <span className="text-xs text-studio-ink-muted">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>
          </div>

          <ProductBuyBox product={product} />

          {/* Description */}
          <div className="rounded-lg bg-white border border-studio-border p-5 space-y-2">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-studio-ink-muted">
              Overview
            </h3>
            <p className="text-sm text-studio-ink-secondary leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Specifications */}
      <section className="space-y-5 pt-12 border-t border-studio-border">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Datasheet
          </span>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Technical Specifications
          </h2>
        </div>

        <SpecsTable groupedSpecs={product.groupedSpecs || {}} />
      </section>

      {/* Customer Reviews */}
      <section className="space-y-5 pt-12 border-t border-studio-border">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Feedback
          </span>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Customer Reviews
          </h2>
        </div>

        <ReviewsList
          productId={product.id}
          initialReviews={product.reviews || []}
          rating={product.rating}
          reviewCount={product.reviewCount}
        />
      </section>

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <section className="space-y-5 pt-12 border-t border-studio-border">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
              More in Category
            </span>
            <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
              You Might Also Consider
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {product.relatedProducts.map((rel: any) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
