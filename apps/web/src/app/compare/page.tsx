"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X, ShoppingBag, Loader2 } from "lucide-react";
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
        setErrorMsg(err.message || "Failed to load specification comparison");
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-studio-border">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Specification Matrix
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight mt-1">
            Compare Hardware
          </h1>
          <p className="text-sm text-studio-ink-secondary mt-1">
            Review display, battery, memory, and connectivity side by side for up to 4 models.
          </p>
        </div>

        {count > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearCompare}
            className="self-start sm:self-auto"
          >
            Clear Selection ({count})
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="py-24 text-center space-y-3">
          <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
          <p className="text-xs text-studio-ink-muted">Loading specification table...</p>
        </div>
      ) : errorMsg ? (
        <div className="py-16 text-center text-[#b93226] text-sm">{errorMsg}</div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center rounded-lg bg-white border border-studio-border space-y-4 max-w-lg mx-auto px-6">
          <div className="h-12 w-12 mx-auto rounded-md bg-studio-subtle border border-studio-border flex items-center justify-center text-studio-ink-muted">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-studio-ink">
              No models selected
            </h3>
            <p className="text-xs text-studio-ink-secondary">
              Use the compare button on any product card or product page to inspect up to 4 models side by side.
            </p>
          </div>
          <Link href="/products">
            <Button variant="default" size="sm">
              Browse Catalog
            </Button>
          </Link>
        </div>
      ) : compareData ? (
        <div className="rounded-lg border border-studio-border bg-white overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-studio-border">
                <th className="w-1/4 p-5 text-left font-mono text-[11px] font-semibold text-studio-ink-muted uppercase tracking-wider bg-studio-canvas align-bottom">
                  Model / Spec
                </th>
                {compareData.products.map((p) => {
                  const thumbnail =
                    p.variants?.[0]?.images?.[0] ||
                    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop";

                  return (
                    <th
                      key={p.id}
                      className="p-5 text-left bg-white border-l border-studio-border min-w-[220px] align-top"
                    >
                      <div className="space-y-3 relative">
                        <button
                          onClick={() => removeFromCompare(p.id)}
                          className="absolute top-0 right-0 p-1 rounded bg-studio-canvas border border-studio-border text-studio-ink-muted hover:text-[#b93226] transition-colors"
                          title="Remove from comparison"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        <div className="relative h-32 w-full rounded-md bg-studio-subtle overflow-hidden border border-studio-border">
                          <Image
                            src={thumbnail}
                            alt={p.title}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div>
                          <div className="font-mono text-[10px] font-semibold text-studio-ink-muted uppercase tracking-wider">
                            {p.brand?.name}
                          </div>
                          <Link
                            href={`/products/${p.slug}`}
                            className="font-display text-sm font-semibold text-studio-ink hover:text-studio-signal block line-clamp-1 mt-0.5"
                          >
                            {p.title}
                          </Link>
                          <div className="font-mono text-sm font-semibold text-studio-ink mt-1 tabular-nums">
                            {formatPrice(p.basePrice)}
                          </div>
                        </div>

                        <Button
                          variant="default"
                          size="sm"
                          disabled={isCartLoading}
                          onClick={() => handleAddToCart(p)}
                          className="w-full text-xs flex items-center justify-center gap-1.5"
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

            <tbody>
              {compareData.specMatrix.map((matrixGroup) => (
                <React.Fragment key={matrixGroup.group}>
                  <tr>
                    <td
                      colSpan={compareData.products.length + 1}
                      className="px-5 py-2.5 bg-studio-canvas border-y border-studio-border font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider"
                    >
                      {matrixGroup.group}
                    </td>
                  </tr>

                  {matrixGroup.features.map((feat: any, idx: number) => (
                    <tr
                      key={idx}
                      className="border-b border-studio-border last:border-b-0 hover:bg-studio-canvas/50 transition-colors"
                    >
                      <td className="px-5 py-3 text-xs font-medium text-studio-ink-secondary">
                        {feat.name}
                      </td>
                      {compareData.products.map((p) => {
                        const val = feat.values[p.id];
                        return (
                          <td
                            key={p.id}
                            className="px-5 py-3 text-xs text-studio-ink font-mono border-l border-studio-border"
                          >
                            {val ? (
                              val
                            ) : (
                              <span className="text-studio-ink-muted">—</span>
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
