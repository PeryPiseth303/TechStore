"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Zap,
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

  // Distinct attributes for swatches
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
    setTimeout(() => setIsAdded(false), 2500);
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
      <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
        {/* Price & Savings */}
        <div className="space-y-1">
          <div className="flex items-baseline space-x-3">
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
              {formatPrice(currentVariant?.price || product.basePrice)}
            </span>
            {currentVariant?.compareAtPrice && currentVariant.compareAtPrice > currentVariant.price && (
              <span className="text-base text-neutral-500 line-through font-mono">
                {formatPrice(currentVariant.compareAtPrice)}
              </span>
            )}
            {discountPercent && (
              <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                Save {discountPercent}%
              </span>
            )}
          </div>
          <div className="text-xs text-neutral-400">
            Price includes all applicable hardware taxes and express insurance.
          </div>
        </div>

        {/* Color Swatches */}
        {colors.length > 0 && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-neutral-300">
              Color: <span className="text-white font-bold">{currentVariant.color}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => {
                const isSelected = currentVariant.color === color;
                return (
                  <button
                    key={color}
                    onClick={() => handleSelectColor(color as string)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                      isSelected
                        ? "bg-primary-500/20 border-primary-500 text-white font-bold shadow-glow-sm"
                        : "bg-void-850 border-white/10 text-neutral-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Storage Swatches */}
        {storages.length > 0 && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-neutral-300">
              Internal Storage:{" "}
              <span className="text-white font-bold">{currentVariant.storage}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {storages.map((storage) => {
                const isSelected = currentVariant.storage === storage;
                return (
                  <button
                    key={storage}
                    onClick={() => handleSelectStorage(storage as string)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all border ${
                      isSelected
                        ? "bg-accent-violet/20 border-accent-violet text-white font-bold shadow-glow-sm"
                        : "bg-void-850 border-white/10 text-neutral-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {storage}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* RAM Swatches */}
        {rams.length > 0 && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-neutral-300">
              Unified Memory (RAM):{" "}
              <span className="text-white font-bold">{currentVariant.ram}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {rams.map((ram) => {
                const isSelected = currentVariant.ram === ram;
                return (
                  <button
                    key={ram}
                    onClick={() => handleSelectRam(ram as string)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all border ${
                      isSelected
                        ? "bg-accent-cyan/20 border-accent-cyan text-white font-bold shadow-glow-sm"
                        : "bg-void-850 border-white/10 text-neutral-400 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {ram}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock Status Badge */}
        <div className="pt-2">
          {currentVariant?.stock > 10 ? (
            <div className="flex items-center text-xs text-emerald-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
              In Stock — Ships Today from Silicon Valley Facility
            </div>
          ) : currentVariant?.stock > 0 ? (
            <div className="flex items-center text-xs text-amber-400 font-medium">
              <AlertCircle className="h-4 w-4 mr-1.5" />
              Low Stock — Only {currentVariant.stock} units remaining
            </div>
          ) : (
            <div className="flex items-center text-xs text-rose-400 font-medium">
              <AlertCircle className="h-4 w-4 mr-1.5" />
              Temporarily Backordered
            </div>
          )}
        </div>

        {/* Quantity Stepper & Actions */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-3 border border-white/10 rounded-xl bg-void-850 px-3 py-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="text-neutral-400 hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-white font-mono w-6 text-center">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(Math.min(currentVariant?.stock || 10, quantity + 1))
                }
                className="text-neutral-400 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              variant="glow"
              size="lg"
              disabled={isCartLoading || currentVariant?.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center space-x-2"
            >
              {isAdded ? (
                <>
                  <Check className="h-5 w-5" />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" />
                  <span>Add to Cart</span>
                </>
              )}
            </Button>
          </div>

          <Button
            variant="glass"
            size="lg"
            disabled={isBuyingNow || currentVariant?.stock <= 0}
            onClick={handleBuyNow}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-primary-600/30 to-accent-violet/30 hover:from-primary-600/50 hover:to-accent-violet/50"
          >
            <Zap className="h-4 w-4 text-primary-400" />
            <span>Instant Stripe Checkout</span>
          </Button>

          {/* Compare Toggle */}
          <button
            onClick={handleToggleCompare}
            className="w-full flex items-center justify-center space-x-2 py-2 text-xs text-neutral-400 hover:text-white transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary-400" />
            <span>
              {isCompared ? "Remove from Comparison" : "Add to Comparison Matrix"}
            </span>
          </button>
        </div>

        {/* Guarantees Box */}
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/5 text-[11px] text-neutral-400 text-center">
          <div className="space-y-1">
            <Truck className="h-4 w-4 mx-auto text-primary-400" />
            <div>Free Express</div>
          </div>
          <div className="space-y-1">
            <RotateCcw className="h-4 w-4 mx-auto text-accent-violet" />
            <div>30-Day Returns</div>
          </div>
          <div className="space-y-1">
            <ShieldCheck className="h-4 w-4 mx-auto text-emerald-400" />
            <div>2-Year Warranty</div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Buy Bar */}
      <StickyBuyBar
        productTitle={product.title}
        selectedVariant={currentVariant}
      />
    </>
  );
}
