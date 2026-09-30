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
      // Show when scrolled down more than 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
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
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-void-900/95 border-t border-white/10 p-3 px-4 backdrop-blur-xl animate-slide-up flex items-center justify-between shadow-2xl">
      <div className="min-w-0 pr-3">
        <div className="text-xs font-bold text-white truncate">{productTitle}</div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-neutral-400 truncate">
            {selectedVariant.name}
          </span>
          <span className="text-sm font-extrabold text-primary-400 font-mono">
            {formatPrice(selectedVariant.price)}
          </span>
        </div>
      </div>

      <Button
        variant="glow"
        size="sm"
        disabled={isLoading || selectedVariant.stock <= 0}
        onClick={handleAddToCart}
        className="flex-shrink-0 flex items-center space-x-1.5"
      >
        {isAdded ? (
          <>
            <Check className="h-4 w-4" />
            <span>Added</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            <span>Add to Cart</span>
          </>
        )}
      </Button>
    </div>
  );
}
