import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, ArrowRight, Tag } from "lucide-react";
import { ProductCard } from "../../components/product-card";
import { DealsHeader } from "./deals-client";
import { api } from "../../lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Current Offers & Seasonal Pricing | TECHSTORE",
  description:
    "Limited-run pricing on selected smartphones, laptops, headphones, and desk hardware.",
};

export default async function DealsPage({
  searchParams,
}: {
  searchParams: { filter?: string };
}) {
  let products: any[] = [];

  try {
    const res = await api.products.list({ limit: 20 });
    products = res?.products || [];
  } catch (err) {
    console.error("Failed to load deals from API:", err);
  }

  const activeFilter = searchParams.filter || "all";

  const dealProducts = products.map((p) => {
    const defaultVariant = p.variants?.[0];
    const basePrice = p.basePrice;
    const compareAt =
      defaultVariant?.compareAtPrice && defaultVariant.compareAtPrice > basePrice
        ? defaultVariant.compareAtPrice
        : Math.round(basePrice * 1.15);

    return {
      ...p,
      variants: p.variants?.map((v: any, idx: number) =>
        idx === 0
          ? {
              ...v,
              compareAtPrice: v.compareAtPrice || compareAt,
            }
          : v,
      ) || [
        {
          id: p.id,
          price: basePrice,
          compareAtPrice: compareAt,
          images: [],
          stock: 50,
        },
      ],
    };
  });

  const filteredDeals = dealProducts.filter((product) => {
    if (activeFilter === "under500") return product.basePrice <= 50000;
    if (activeFilter === "flagships") return product.basePrice >= 100000;
    if (activeFilter === "top-rated") return product.rating >= 4.8;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <DealsHeader activeFilter={activeFilter} />

      {/* Store Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-studio-border">
          <ShieldCheck className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-semibold text-studio-ink">Price Match Guarantee</div>
            <div className="text-xs text-studio-ink-muted mt-0.5">
              Matched against authorized US retailers
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-studio-border">
          <Truck className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-semibold text-studio-ink">Free Express Shipping</div>
            <div className="text-xs text-studio-ink-muted mt-0.5">
              Insured delivery on orders $100+
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-studio-border">
          <RotateCcw className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-semibold text-studio-ink">30-Day Open-Box Trial</div>
            <div className="text-xs text-studio-ink-muted mt-0.5">
              No restocking fees on returned hardware
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="space-y-6">
        <div className="flex items-end justify-between border-b border-studio-border pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-studio-ink">
              {activeFilter === "under500"
                ? "Under $500"
                : activeFilter === "flagships"
                ? "Flagship Hardware"
                : activeFilter === "top-rated"
                ? "Highest Rated (4.8+)"
                : "All Current Offers"}
            </h2>
            <p className="font-mono text-xs text-studio-ink-muted mt-0.5 tabular-nums">
              {filteredDeals.length} items available
            </p>
          </div>

          <Link
            href="/products"
            className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1 transition-colors"
          >
            <span>Full Catalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {filteredDeals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg border border-studio-border space-y-3">
            <Tag className="h-8 w-8 text-studio-ink-muted mx-auto" />
            <h3 className="font-display text-base font-semibold text-studio-ink">
              No offers in this filter
            </h3>
            <p className="text-xs text-studio-ink-secondary">
              Switch tabs or browse our complete catalog.
            </p>
            <div className="pt-2">
              <Link
                href="/deals"
                className="px-4 py-2 rounded-md bg-studio-ink text-xs font-medium text-studio-canvas hover:bg-[#2a2926] transition-colors inline-block"
              >
                Show All Offers
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
