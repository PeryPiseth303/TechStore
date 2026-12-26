"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, Plus, SlidersHorizontal, Check, Package } from "lucide-react";
import { formatPrice } from "../lib/utils";
import { useCart } from "../lib/cart-context";
import { useCompare } from "../lib/compare-context";

export interface ProductCardProps {
  product: {
    id: string;
    title: string;
    slug: string;
    subtitle?: string | null;
    brand?: { name: string; slug: string };
    category?: { name: string; slug: string };
    basePrice: number;
    rating: number;
    reviewCount: number;
    variants?: Array<{
      id: string;
      price: number;
      compareAtPrice?: number | null;
      images: string[];
      stock: number;
    }>;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, isLoading: isCartLoading } = useCart();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const [isAdded, setIsAdded] = useState(false);

  const defaultVariant = product.variants?.[0];
  const thumbnail = defaultVariant?.images?.[0] || "";
  const [imgError, setImgError] = useState(!thumbnail);

  const isCompared = isInCompare(product.id);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant) return;

    await addItem(defaultVariant.id, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeFromCompare(product.id);
    } else {
      addToCompare({
        id: product.id,
        slug: product.slug,
        title: product.title,
        price: product.basePrice,
        imageUrl: thumbnail,
      });
    }
  };

  const discountPercent =
    defaultVariant?.compareAtPrice && defaultVariant.compareAtPrice > product.basePrice
      ? Math.round(
          ((defaultVariant.compareAtPrice - product.basePrice) /
            defaultVariant.compareAtPrice) *
            100,
        )
      : null;

  return (
    <article className="group rounded-lg bg-white border border-studio-border hover:border-studio-border-strong transition-colors duration-200 flex flex-col justify-between overflow-hidden">
      <div>
        {/* Studio Photography Stage */}
        <div className="relative aspect-[4/3] w-full bg-studio-subtle overflow-hidden border-b border-studio-border">
          <Link href={`/products/${product.slug}`} className="block relative h-full w-full">
            {!imgError && thumbnail ? (
              <Image
                src={thumbnail}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                onError={() => setImgError(true)}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-studio-subtle text-studio-ink-muted p-6 text-center">
                <Package className="h-7 w-7 stroke-[1.5]" />
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {product.brand?.name || "Hardware"} · Studio Photo Pending
                </span>
              </div>
            )}
          </Link>

          {/* Subtle Printed Discount Tag */}
          {discountPercent && (
            <span className="absolute top-3 left-3 font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-studio-signal text-white">
              -{discountPercent}%
            </span>
          )}

          {/* Compare Toggle */}
          <button
            onClick={handleToggleCompare}
            title={isCompared ? "Remove from comparison" : "Compare specs"}
            aria-label={isCompared ? "Remove from comparison" : "Compare specs"}
            className={`absolute top-3 right-3 h-8 w-8 rounded-md flex items-center justify-center border transition-colors ${
              isCompared
                ? "bg-studio-ink text-studio-canvas border-studio-ink"
                : "bg-white/90 text-studio-ink-secondary hover:text-studio-ink border-studio-border hover:border-studio-border-strong"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Copy & Specs */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted truncate">
              {product.brand?.name || "Hardware"}
              {product.category?.name ? ` · ${product.category.name}` : ""}
            </span>

            <div className="flex items-center gap-1 flex-shrink-0">
              <Star className="h-3 w-3 fill-studio-ink text-studio-ink" />
              <span className="font-mono text-[11px] font-medium text-studio-ink tabular-nums">
                {product.rating > 0 ? product.rating.toFixed(1) : "5.0"}
              </span>
              <span className="font-mono text-[10px] text-studio-ink-muted tabular-nums">
                ({product.reviewCount || 12})
              </span>
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-display text-base font-semibold text-studio-ink tracking-tight line-clamp-1 group-hover:text-studio-signal transition-colors">
              {product.title}
            </h3>
            {product.subtitle && (
              <p className="text-xs text-studio-ink-secondary line-clamp-1 mt-0.5">
                {product.subtitle}
              </p>
            )}
          </Link>
        </div>
      </div>

      {/* Price & Add Action */}
      <div className="px-4 py-3.5 border-t border-studio-border bg-studio-canvas/40 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-sm font-semibold text-studio-ink tabular-nums">
            {formatPrice(product.basePrice)}
          </span>
          {defaultVariant?.compareAtPrice && defaultVariant.compareAtPrice > product.basePrice && (
            <span className="font-mono text-xs text-studio-ink-muted line-through tabular-nums">
              {formatPrice(defaultVariant.compareAtPrice)}
            </span>
          )}
        </div>

        <button
          onClick={handleQuickAdd}
          disabled={isCartLoading || !defaultVariant || defaultVariant.stock <= 0}
          className={`inline-flex items-center gap-1 h-8 px-3 rounded-md text-xs font-medium transition-colors disabled:opacity-40 ${
            isAdded
              ? "bg-[#1b6b46] text-white"
              : "bg-studio-ink text-studio-canvas hover:bg-[#2a2926]"
          }`}
          title="Add to bag"
        >
          {isAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
