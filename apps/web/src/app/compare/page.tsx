"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  SlidersHorizontal,
  X,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { useCompare } from "../../lib/compare-context";
import { useCart } from "../../lib/cart-context";
import { api } from "../../lib/api";
import { formatPrice } from "../../lib/utils";
import { Button } from "@techstore/ui";

export default function ComparePage() {
  const { items, removeFromCompare, clearCompare, count } = useCompare();
  const { addItem, isLoading: isCartLoading } = useCart();

  const [compareData, setCompareData] = useState<{
    products: any[];
    specMatrix: any[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (items.length === 0) {
      setCompareData(null);
      return;
    }

    const fetchComparison = async () => {
      setIsLoading(true);
      setErrorMsg("");
      try {
        const identifiers = items.map((i) => i.id);
        const data = await api.products.compare(identifiers);
        setCompareData(data);
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to load product comparison matrix");
      } finally {
        setIsLoading(false);
      }
    };

    fetchComparison();
  }, [items]);

  const handleAddToCart = async (product: any) => {
    const variant = product.variants?.[0];
    if (variant) {
      await addItem(variant.id, 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs text-primary-400 font-bold uppercase tracking-wider mb-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Side-by-Side Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Compare Hardware Specs
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Inspect microarchitectural, battery, and optical differences across up to 4 models.
          </p>
        </div>

        {count > 0 && (
          <Button
            variant="glass"
            size="sm"
            onClick={clearCompare}
            className="self-start sm:self-auto"
          >
            Clear All ({count})
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="py-24 text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
          <p className="text-sm text-neutral-400">
            Constructing specification matrix...
          </p>
        </div>
      ) : errorMsg ? (
        <div className="py-16 text-center text-rose-400 text-sm">
          {errorMsg}
        </div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-void-900 border border-white/5 space-y-4 max-w-lg mx-auto">
          <div className="h-16 w-16 mx-auto rounded-full bg-void-800 border border-white/5 flex items-center justify-center text-neutral-500">
            <SlidersHorizontal className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No products selected</h3>
            <p className="text-xs text-neutral-400">
              Select up to 4 products from the catalog or product pages to compare technical specifications side by side.
            </p>
          </div>
          <Link href="/products">
            <Button variant="glow" size="sm">
              Explore Catalog
            </Button>
          </Link>
        </div>
      ) : compareData ? (
        <div className="space-y-8 overflow-x-auto">
          {/* Comparison Table */}
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="w-1/4 p-4 text-left text-xs font-bold text-neutral-400 uppercase tracking-wider bg-void-900/60 rounded-tl-2xl border-b border-white/10">
                  Feature / Model
                </th>
                {compareData.products.map((p) => {
                  const thumbnail =
                    p.variants?.[0]?.images?.[0] ||
                    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop";

                  return (
                    <th
                      key={p.id}
                      className="p-4 text-left bg-void-900/60 border-b border-white/10 min-w-[220px]"
                    >
                      <div className="space-y-3 relative group">
                        <button
                          onClick={() => removeFromCompare(p.id)}
                          className="absolute -top-1 -right-1 p-1 rounded-md bg-void-800 text-neutral-400 hover:text-rose-400 transition-colors"
                          title="Remove from comparison"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        <div className="relative h-32 w-full rounded-xl bg-void-850 overflow-hidden border border-white/5">
                          <Image
                            src={thumbnail}
                            alt={p.title}
                            fill
                            className="object-contain p-2"
                          />
                        </div>

                        <div>
                          <div className="text-[10px] font-bold text-primary-400 uppercase tracking-wider">
                            {p.brand?.name}
                          </div>
                          <Link
                            href={`/products/${p.slug}`}
                            className="text-sm font-bold text-white hover:text-primary-300 block line-clamp-1"
                          >
                            {p.title}
                          </Link>
                          <div className="text-base font-extrabold text-white font-mono mt-1">
                            {formatPrice(p.basePrice)}
                          </div>
                        </div>

                        <Button
                          variant="glow"
                          size="sm"
                          disabled={isCartLoading}
                          onClick={() => handleAddToCart(p)}
                          className="w-full text-xs flex items-center justify-center space-x-1.5"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Add to Cart</span>
                        </Button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Spec Groups Matrix */}
            <tbody>
              {compareData.specMatrix.map((matrixGroup) => (
                <React.Fragment key={matrixGroup.group}>
                  {/* Group Banner */}
                  <tr>
                    <td
                      colSpan={compareData.products.length + 1}
                      className="px-4 py-3 bg-void-850 border-t border-b border-white/10 text-xs font-bold text-white uppercase tracking-wider font-display"
                    >
                      {matrixGroup.group}
                    </td>
                  </tr>

                  {/* Feature Rows */}
                  {matrixGroup.features.map((feat: any, idx: number) => (
                    <tr
                      key={idx}
                      className="border-b border-white/5 hover:bg-white/2 transition-colors"
                    >
                      <td className="p-4 text-xs font-medium text-neutral-400">
                        {feat.name}
                      </td>
                      {compareData.products.map((p) => {
                        const val = feat.values[p.id];
                        return (
                          <td
                            key={p.id}
                            className="p-4 text-xs text-white font-mono font-semibold"
                          >
                            {val ? (
                              val
                            ) : (
                              <span className="text-neutral-600 font-normal">
                                —
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
