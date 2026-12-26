import React from "react";
import Link from "next/link";
import { Filter, X, ArrowLeft, ArrowRight } from "lucide-react";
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

  const activeTags: Array<{ label: string; key: string }> = [];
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
    activeTags.push({ label: `Rating: ${searchParams.minRating}.0+`, key: "minRating" });
  }

  const activeCategoryName = searchParams.categorySlug
    ? categories.find((c) => c.slug === searchParams.categorySlug)?.name
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Editorial Catalog Header */}
      <div className="pb-6 border-b border-studio-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Hardware Directory
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight">
            {activeCategoryName || "All Products"}
          </h1>
          <p className="text-sm text-studio-ink-secondary">
            Filter by category, brand, memory, or storage to compare models side by side.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-studio-ink-muted tabular-nums">
            {pagination.total} {pagination.total === 1 ? "item" : "items"}
          </span>
          <SortDropdown />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <div className="lg:col-span-3">
          <div className="sticky top-24 rounded-lg bg-white border border-studio-border p-5">
            <FilterSidebar categories={categories} brands={brands} />
          </div>
        </div>

        {/* Product Grid Column */}
        <div className="lg:col-span-9 space-y-6">
          {activeTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
                Active:
              </span>
              {activeTags.map((tag) => (
                <Link
                  key={tag.key}
                  href="/products"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-studio-border-strong text-studio-ink text-xs hover:bg-studio-subtle transition-colors"
                >
                  <span>{tag.label}</span>
                  <X className="h-3 w-3 text-studio-ink-muted" />
                </Link>
              ))}
            </div>
          )}

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center rounded-lg bg-white border border-studio-border space-y-3">
              <div className="h-11 w-11 mx-auto rounded-md bg-studio-subtle border border-studio-border flex items-center justify-center text-studio-ink-muted">
                <Filter className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-studio-ink">
                No matching products
              </h3>
              <p className="text-xs text-studio-ink-secondary max-w-sm mx-auto">
                Try broadening your price range or clearing active hardware filters.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="px-4 py-2 rounded-md bg-studio-ink text-studio-canvas text-xs font-medium hover:bg-[#2a2926] transition-colors inline-block"
                >
                  Clear Filters
                </Link>
              </div>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              {currentPage > 1 && (
                <Link
                  href={`/products?page=${currentPage - 1}`}
                  className="h-9 w-9 flex items-center justify-center rounded-md bg-white border border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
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
                    className={`h-9 w-9 rounded-md text-xs font-mono font-medium flex items-center justify-center transition-colors ${
                      isCurrent
                        ? "bg-studio-ink text-studio-canvas"
                        : "bg-white border border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}

              {currentPage < pagination.totalPages && (
                <Link
                  href={`/products?page=${currentPage + 1}`}
                  className="h-9 w-9 flex items-center justify-center rounded-md bg-white border border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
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
