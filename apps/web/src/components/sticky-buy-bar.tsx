"use client";

import React, { useState, useEffect } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { formatPrice } from "../lib/utils";
import { useCart } from "../lib/cart-context";
import { Button } from "@techstore/ui";

interface StickyBuyBarProps {
  productTitle: string;
  selectedVariant: any;
}

export function StickyBuyBar({ productTitle, selectedVariant }: StickyBuyBarProps) {
  const { addItem, isLoading } = useCart();
  const [isVisible, setIsVisible] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isVisible || !selectedVariant) return null;

  const handleAddToCart = async () => {
    await addItem(selectedVariant.id, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-studio-border p-3 px-4 backdrop-blur-sm animate-slide-up flex items-center justify-between shadow-studio-md">
      <div className="min-w-0 pr-3">
        <div className="text-xs font-semibold text-studio-ink truncate">{productTitle}</div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-studio-ink-muted truncate">
            {selectedVariant.name}
          </span>
          <span className="font-mono text-xs font-semibold text-studio-ink tabular-nums">
            {formatPrice(selectedVariant.price)}
          </span>
        </div>
      </div>

      <Button
        variant="default"
        size="sm"
        disabled={isLoading || selectedVariant.stock <= 0}
        onClick={handleAddToCart}
        className="flex-shrink-0 flex items-center gap-1.5"
      >
        {isAdded ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>Added</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </>
        )}
      </Button>
    </div>
  );
}
