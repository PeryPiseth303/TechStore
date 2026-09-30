import React from "react";
import Link from "next/link";
import { Filter, X, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { ProductCard } from "../../components/product-card";
import { FilterSidebar } from "../../components/filter-sidebar";
import { SortDropdown } from "../../components/sort-dropdown";
import { api } from "../../lib/api";

interface ProductsPageProps {
  searchParams: {
    brandSlug?: string;
    categorySlug?: string;
    minPrice?: string;
    maxPrice?: string;
    ram?: string | string[];
    storage?: string | string[];
    minRating?: string;
    search?: string;
    sort?: string;
    page?: string;
    limit?: string;
  };
}

export const dynamic = "force-dynamic";

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  let productsData: { products: any[]; pagination: any } = {
    products: [],
    pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
  };
  let categories: any[] = [];
  let brands: any[] = [];

  try {
    const [pData, cats, brs] = await Promise.all([
      api.products.list(searchParams),
      api.products.categories(),
      api.products.brands(),
    ]);
    productsData = pData;
    categories = cats || [];
    brands = brs || [];
  } catch (err) {
    console.error("Failed to load products from API:", err);
  }

  const { products, pagination } = productsData;
  const currentPage = Number(searchParams.page) || 1;

  // Compute active filters for tag pills
  const activeTags: Array<{ label: string; key: string; value?: string }> = [];
  if (searchParams.search) {
    activeTags.push({ label: `Search: "${searchParams.search}"`, key: "search" });
  }
  if (searchParams.brandSlug) {
    const b = brands.find((br) => br.slug === searchParams.brandSlug);
    activeTags.push({ label: `Brand: ${b?.name || searchParams.brandSlug}`, key: "brandSlug" });
  }
  if (searchParams.categorySlug) {
    const c = categories.find((cat) => cat.slug === searchParams.categorySlug);
    activeTags.push({ label: `Category: ${c?.name || searchParams.categorySlug}`, key: "categorySlug" });
  }
  if (searchParams.minPrice) {
    activeTags.push({ label: `Min: $${Number(searchParams.minPrice) / 100}`, key: "minPrice" });
  }
  if (searchParams.maxPrice) {
    activeTags.push({ label: `Max: $${Number(searchParams.maxPrice) / 100}`, key: "maxPrice" });
  }
  if (searchParams.minRating) {
    activeTags.push({ label: `Rating: ${searchParams.minRating}★+`, key: "minRating" });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-void-900 via-void-850 to-void-900 border border-white/10 p-6 sm:p-8 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-primary-600/10 blur-3xl" />
        <div className="space-y-2 relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-1.5 text-xs text-primary-400 font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hardware Catalog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Flagship Devices & Gear
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400">
            Engineered hardware benchmarked for maximum speed and rock-solid reliability.
          </p>
        </div>
      </div>

      {/* Main Grid with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl bg-void-900 border border-white/10 p-5">
            <FilterSidebar categories={categories} brands={brands} />
          </div>
        </div>

        {/* Product Catalog Column */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar: Count, Active Filter Tags, Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-sm font-semibold text-white font-mono">
                {pagination.total}
              </span>{" "}
              <span className="text-xs text-neutral-400">products found</span>
            </div>

            <SortDropdown />
          </div>

          {/* Active Filter Tags */}
          {activeTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-neutral-500">Active filters:</span>
              {activeTags.map((tag) => (
                <Link
                  key={tag.key}
                  href={`/products`}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs hover:bg-primary-500/25 transition-colors"
                >
                  <span>{tag.label}</span>
                  <X className="h-3 w-3 ml-1" />
                </Link>
              ))}
            </div>
          )}

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center rounded-2xl bg-void-900 border border-white/5 space-y-3">
              <div className="h-12 w-12 mx-auto rounded-full bg-void-800 border border-white/5 flex items-center justify-center text-neutral-600">
                <Filter className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">No products found</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                No hardware matches your active filters. Try loosening your price range or clearing selected attributes.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="px-4 py-2 rounded-xl bg-void-800 text-xs font-semibold text-white hover:bg-white/10 transition-colors inline-block"
                >
                  Clear All Filters
                </Link>
              </div>
            </div>
          )}

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 pt-8">
              {currentPage > 1 && (
                <Link
                  href={`/products?page=${currentPage - 1}`}
                  className="p-2 rounded-xl bg-void-900 border border-white/10 text-neutral-300 hover:text-white hover:bg-void-850 text-xs"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              )}

              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => {
                const isCurrent = p === currentPage;
                return (
                  <Link
                    key={p}
                    href={`/products?page=${p}`}
                    className={`h-9 w-9 rounded-xl text-xs font-bold font-mono flex items-center justify-center transition-colors ${
                      isCurrent
                        ? "bg-primary-500 text-white shadow-glow-sm"
                        : "bg-void-900 border border-white/10 text-neutral-300 hover:text-white hover:bg-void-850"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}

              {currentPage < pagination.totalPages && (
                <Link
                  href={`/products?page=${currentPage + 1}`}
                  className="p-2 rounded-xl bg-void-900 border border-white/10 text-neutral-300 hover:text-white hover:bg-void-850 text-xs"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
