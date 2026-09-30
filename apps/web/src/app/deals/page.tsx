import React from "react";
import Link from "next/link";
import {
  Flame,
  Tag,
  Clock,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Zap,
} from "lucide-react";
import { ProductCard } from "../../components/product-card";
import { DealsHeader } from "./deals-client";
import { api } from "../../lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Exclusive Tech Deals & Flash Sales | TechStore",
  description:
    "Save big on flagship hardware, laptops, smartphones, and audio gear. Verified discounts and limited-time hardware promotional codes.",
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

  // Filter deals based on active filter tab
  const activeFilter = searchParams.filter || "all";

  const dealProducts = products.map((p) => {
    // Ensure product has a simulated deal discount if compareAtPrice is missing
    const defaultVariant = p.variants?.[0];
    const basePrice = p.basePrice;
    const compareAt =
      defaultVariant?.compareAtPrice && defaultVariant.compareAtPrice > basePrice
        ? defaultVariant.compareAtPrice
        : Math.round(basePrice * 1.15); // 15% discount comparison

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
    if (activeFilter === "under500") {
      return product.basePrice <= 50000;
    }
    if (activeFilter === "flagships") {
      return product.basePrice >= 100000;
    }
    if (activeFilter === "top-rated") {
      return product.rating >= 4.8;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Interactive Hero Banner with Live Countdown & Coupons */}
      <DealsHeader activeFilter={activeFilter} />

      {/* Perks Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-void-900 border border-white/10">
          <div className="h-10 w-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Price Match Guarantee</div>
            <div className="text-[11px] text-neutral-400">Lowest official price matched</div>
          </div>
        </div>

        <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-void-900 border border-white/10">
          <div className="h-10 w-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">Free Express Shipping</div>
            <div className="text-[11px] text-neutral-400">Next-day insured delivery on $99+</div>
          </div>
        </div>

        <div className="flex items-center space-x-3.5 p-4 rounded-2xl bg-void-900 border border-white/10">
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <RotateCcw className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-white">30-Day Risk-Free Trial</div>
            <div className="text-[11px] text-neutral-400">Zero restocking fees on returns</div>
          </div>
        </div>
      </div>

      {/* Deal Products Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {activeFilter === "under500"
                  ? "Deals Under $500"
                  : activeFilter === "flagships"
                  ? "Flagship Hardware Sales"
                  : activeFilter === "top-rated"
                  ? "Top Rated Deals (4.8★+)"
                  : "All Verified Hardware Deals"}
              </h2>
              <p className="text-xs text-neutral-400">
                Showing {filteredDeals.length} limited-time offers
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center space-x-1"
          >
            <span>View Full Catalog</span>
            <Zap className="h-3.5 w-3.5 ml-1" />
          </Link>
        </div>

        {/* Deals Grid */}
        {filteredDeals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDeals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-void-900 rounded-3xl border border-white/10 space-y-3">
            <Flame className="h-10 w-10 text-neutral-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No deals in this category</h3>
            <p className="text-xs text-neutral-400">
              Check back soon or explore our full hardware catalog.
            </p>
            <div className="pt-2">
              <Link
                href="/deals"
                className="px-4 py-2 rounded-xl bg-void-800 text-xs font-semibold text-white hover:bg-white/10 transition-colors inline-block"
              >
                Reset Filter
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
