"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingBag, SlidersHorizontal, Check } from "lucide-react";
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
  const thumbnail =
    defaultVariant?.images?.[0] ||
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop";

  const isCompared = isInCompare(product.id);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant) return;

    await addItem(defaultVariant.id, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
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
    <div className="group relative rounded-2xl bg-void-900 border border-white/10 hover:border-primary-500/40 p-4 transition-all duration-300 hover:shadow-2xl hover:shadow-primary-950/40 flex flex-col justify-between overflow-hidden">
      {/* Background Soft Glow on Hover */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary-600/10 blur-2xl group-hover:bg-primary-500/20 transition-all duration-500" />

      <div>
        {/* Top Badges & Actions */}
        <div className="flex items-center justify-between z-10 relative mb-3">
          <div className="flex items-center space-x-1.5">
            {product.brand && (
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-400 bg-primary-500/10 border border-primary-500/20 px-2 py-0.5 rounded-full">
                {product.brand.name}
              </span>
            )}
            {discountPercent && (
              <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                Save {discountPercent}%
              </span>
            )}
          </div>

          {/* Compare Toggle Button */}
          <button
            onClick={handleToggleCompare}
            title={isCompared ? "Remove from comparison" : "Add to comparison"}
            className={`p-1.5 rounded-lg border transition-colors ${
              isCompared
                ? "bg-primary-500 text-white border-primary-400"
                : "bg-void-800/80 text-neutral-400 hover:text-white border-white/5 hover:border-white/20"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Product Image */}
        <Link href={`/products/${product.slug}`} className="block relative h-48 w-full rounded-xl bg-void-850 overflow-hidden mb-4 border border-white/5">
          <Image
            src={thumbnail}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Rating */}
        <div className="flex items-center space-x-1.5 mb-1.5">
          <div className="flex text-amber-400">
            <Star className="h-3.5 w-3.5 fill-current" />
          </div>
          <span className="text-xs font-semibold text-white font-mono">
            {product.rating > 0 ? product.rating.toFixed(1) : "5.0"}
          </span>
          <span className="text-[11px] text-neutral-500">
            ({product.reviewCount || 12})
          </span>
        </div>

        {/* Title & Subtitle */}
        <Link href={`/products/${product.slug}`} className="block group-hover:text-primary-400 transition-colors">
          <h3 className="text-base font-bold text-white tracking-tight line-clamp-1">
            {product.title}
          </h3>
          {product.subtitle && (
            <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
              {product.subtitle}
            </p>
          )}
        </Link>
      </div>

      {/* Pricing & Quick Add Bar */}
      <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between">
        <div>
          <div className="text-[10px] text-neutral-400 uppercase tracking-wider">
            Starting at
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-base font-extrabold text-white font-mono">
              {formatPrice(product.basePrice)}
            </span>
            {defaultVariant?.compareAtPrice && defaultVariant.compareAtPrice > product.basePrice && (
              <span className="text-xs text-neutral-500 line-through font-mono">
                {formatPrice(defaultVariant.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Quick Add Button */}
        <button
          onClick={handleQuickAdd}
          disabled={isCartLoading || !defaultVariant || defaultVariant.stock <= 0}
          className={`flex items-center justify-center h-9 w-9 rounded-xl transition-all ${
            isAdded
              ? "bg-emerald-500 text-white"
              : "bg-void-800 hover:bg-primary-600 text-neutral-300 hover:text-white border border-white/10 hover:border-primary-500/50 hover:shadow-glow-sm"
          }`}
          title="Quick add to cart"
        >
          {isAdded ? (
            <Check className="h-4 w-4" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}
