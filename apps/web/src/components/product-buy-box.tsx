"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  ArrowRight,
  Check,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  RotateCcw,
  AlertCircle,
  Plus,
  Minus,
} from "lucide-react";
import { useCart } from "../lib/cart-context";
import { useCompare } from "../lib/compare-context";
import { formatPrice } from "../lib/utils";
import { Button } from "@techstore/ui";
import { StickyBuyBar } from "./sticky-buy-bar";

interface ProductBuyBoxProps {
  product: {
    id: string;
    title: string;
    slug: string;
    basePrice: number;
    variants: any[];
  };
}

export function ProductBuyBox({ product }: ProductBuyBoxProps) {
  const router = useRouter();
  const { addItem, isLoading: isCartLoading } = useCart();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const variants = product.variants || [];
  const currentVariant = variants[selectedVariantIndex] || variants[0];

  const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean)));
  const storages = Array.from(new Set(variants.map((v) => v.storage).filter(Boolean)));
  const rams = Array.from(new Set(variants.map((v) => v.ram).filter(Boolean)));

  const handleSelectColor = (color: string) => {
    const idx = variants.findIndex(
      (v) => v.color === color && (v.storage === currentVariant.storage || !v.storage),
    );
    if (idx !== -1) setSelectedVariantIndex(idx);
    else {
      const fallbackIdx = variants.findIndex((v) => v.color === color);
      if (fallbackIdx !== -1) setSelectedVariantIndex(fallbackIdx);
    }
  };

  const handleSelectStorage = (storage: string) => {
    const idx = variants.findIndex(
      (v) => v.storage === storage && (v.color === currentVariant.color || !v.color),
    );
    if (idx !== -1) setSelectedVariantIndex(idx);
    else {
      const fallbackIdx = variants.findIndex((v) => v.storage === storage);
      if (fallbackIdx !== -1) setSelectedVariantIndex(fallbackIdx);
    }
  };

  const handleSelectRam = (ram: string) => {
    const idx = variants.findIndex((v) => v.ram === ram);
    if (idx !== -1) setSelectedVariantIndex(idx);
  };

  const handleAddToCart = async () => {
    if (!currentVariant) return;
    await addItem(currentVariant.id, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2200);
  };

  const handleBuyNow = async () => {
    if (!currentVariant) return;
    setIsBuyingNow(true);
    try {
      await addItem(currentVariant.id, quantity);
      router.push("/checkout");
    } finally {
      setIsBuyingNow(false);
    }
  };

  const isCompared = isInCompare(product.id);

  const handleToggleCompare = () => {
    if (isCompared) {
      removeFromCompare(product.id);
    } else {
      addToCompare({
        id: product.id,
        slug: product.slug,
        title: product.title,
        price: currentVariant?.price || product.basePrice,
        imageUrl: currentVariant?.images?.[0],
      });
    }
  };

  const discountPercent =
    currentVariant?.compareAtPrice && currentVariant.compareAtPrice > currentVariant.price
      ? Math.round(
          ((currentVariant.compareAtPrice - currentVariant.price) /
            currentVariant.compareAtPrice) *
            100,
        )
      : null;

  return (
    <>
      <div className="rounded-lg bg-white border border-studio-border p-6 space-y-6">
        {/* Price & Savings */}
        <div className="space-y-1 pb-5 border-b border-studio-border">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-mono text-3xl font-semibold text-studio-ink tabular-nums">
              {formatPrice(currentVariant?.price || product.basePrice)}
            </span>
            {currentVariant?.compareAtPrice && currentVariant.compareAtPrice > currentVariant.price && (
              <span className="font-mono text-base text-studio-ink-muted line-through tabular-nums">
                {formatPrice(currentVariant.compareAtPrice)}
              </span>
            )}
            {discountPercent && (
              <span className="font-mono text-[11px] font-semibold text-studio-signal bg-[#fdf2ee] border border-[#f0c6c1] px-2 py-0.5 rounded-sm">
                Save {discountPercent}%
              </span>
            )}
          </div>
          <p className="text-xs text-studio-ink-muted">
            Includes insured express delivery on orders over $100.
          </p>
        </div>

        {/* Finish / Color */}
        {colors.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-wider text-studio-ink-muted">
                Finish
              </span>
              <span className="font-medium text-studio-ink">{currentVariant.color}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => {
                const isSelected = currentVariant.color === color;
                return (
                  <button
                    key={color as string}
                    onClick={() => handleSelectColor(color as string)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                      isSelected
                        ? "bg-studio-ink border-studio-ink text-studio-canvas"
                        : "bg-studio-canvas border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
                    }`}
                  >
                    {color as string}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Storage */}
        {storages.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-wider text-studio-ink-muted">
                Storage
              </span>
              <span className="font-mono font-medium text-studio-ink">{currentVariant.storage}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {storages.map((storage) => {
                const isSelected = currentVariant.storage === storage;
                return (
                  <button
                    key={storage as string}
                    onClick={() => handleSelectStorage(storage as string)}
                    className={`px-3.5 py-2 rounded-md text-xs font-mono transition-colors border ${
                      isSelected
                        ? "bg-studio-ink border-studio-ink text-studio-canvas font-medium"
                        : "bg-studio-canvas border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
                    }`}
                  >
                    {storage as string}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Memory */}
        {rams.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-wider text-studio-ink-muted">
                Memory
              </span>
              <span className="font-mono font-medium text-studio-ink">{currentVariant.ram}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {rams.map((ram) => {
                const isSelected = currentVariant.ram === ram;
                return (
                  <button
                    key={ram as string}
                    onClick={() => handleSelectRam(ram as string)}
                    className={`px-3.5 py-2 rounded-md text-xs font-mono transition-colors border ${
                      isSelected
                        ? "bg-studio-ink border-studio-ink text-studio-canvas font-medium"
                        : "bg-studio-canvas border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
                    }`}
                  >
                    {ram as string}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inventory Status */}
        <div className="pt-1">
          {currentVariant?.stock > 10 ? (
            <div className="flex items-center text-xs text-[#1b6b46] font-medium">
              <span className="h-2 w-2 rounded-full bg-[#1b6b46] mr-2" />
              In stock — dispatches within 24 hours
            </div>
          ) : currentVariant?.stock > 0 ? (
            <div className="flex items-center text-xs text-[#9a5b13] font-medium">
              <AlertCircle className="h-3.5 w-3.5 mr-1.5" />
              Low stock — {currentVariant.stock} units remaining
            </div>
          ) : (
            <div className="flex items-center text-xs text-[#b93226] font-medium">
              <AlertCircle className="h-3.5 w-3.5 mr-1.5" />
              Currently out of stock
            </div>
          )}
        </div>

        {/* Quantity & Primary Actions */}
        <div className="space-y-3 pt-4 border-t border-studio-border">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center border border-studio-border-strong rounded-md bg-studio-canvas h-11 px-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="text-studio-ink-secondary hover:text-studio-ink p-2"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono text-sm font-semibold text-studio-ink w-7 text-center tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(Math.min(currentVariant?.stock || 10, quantity + 1))
                }
                className="text-studio-ink-secondary hover:text-studio-ink p-2"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button
              variant="default"
              size="lg"
              disabled={isCartLoading || currentVariant?.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2"
            >
              {isAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </Button>
          </div>

          <Button
            variant="outline"
            size="lg"
            disabled={isBuyingNow || currentVariant?.stock <= 0}
            onClick={handleBuyNow}
            className="w-full flex items-center justify-center gap-2"
          >
            <span>Buy Now</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <button
            onClick={handleToggleCompare}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs text-studio-ink-secondary hover:text-studio-ink transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>
              {isCompared ? "Remove from comparison" : "Compare specifications"}
            </span>
          </button>
        </div>

        {/* Guarantees Strip */}
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-studio-border text-[11px] text-studio-ink-secondary text-center">
          <div className="space-y-1">
            <Truck className="h-4 w-4 mx-auto text-studio-ink" />
            <div>Free Express</div>
          </div>
          <div className="space-y-1">
            <RotateCcw className="h-4 w-4 mx-auto text-studio-ink" />
            <div>30-Day Returns</div>
          </div>
          <div className="space-y-1">
            <ShieldCheck className="h-4 w-4 mx-auto text-studio-ink" />
            <div>2-Year Warranty</div>
          </div>
        </div>
      </div>

      <StickyBuyBar
        productTitle={product.title}
        selectedVariant={currentVariant}
      />
    </>
  );
}
