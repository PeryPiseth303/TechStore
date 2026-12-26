"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useCart } from "../lib/cart-context";
import { formatPrice } from "../lib/utils";
import { Button } from "@techstore/ui";

export function CartDrawer() {
  const router = useRouter();
  const {
    cart,
    isLoading,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError("");
    setIsApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput("");
    } catch (err: any) {
      setCouponError(err.message || "Invalid promo code");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleCheckout = () => {
    closeDrawer();
    router.push("/checkout");
  };

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = cart?.discount || 0;
  const total = cart?.total || 0;
  const freeShippingThreshold = 10000;
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-studio-ink/40 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-white border-l border-studio-border shadow-studio-lg flex flex-col animate-slide-left">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-studio-border bg-studio-canvas">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-4 w-4 text-studio-ink" />
              <h2 className="font-display text-base font-semibold text-studio-ink">
                Shopping Bag
              </h2>
              <span className="font-mono text-xs text-studio-ink-muted tabular-nums">
                ({cart?.itemCount || 0})
              </span>
            </div>
            <button
              onClick={closeDrawer}
              className="p-1.5 rounded-md text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle transition-colors"
              aria-label="Close bag"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Free Shipping Bar */}
          <div className="px-6 py-3 bg-studio-canvas/50 border-b border-studio-border">
            {subtotal >= freeShippingThreshold ? (
              <div className="flex items-center text-xs text-[#1b6b46] font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 mr-2 flex-shrink-0" />
                Free insured express shipping unlocked
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-xs text-studio-ink-secondary">
                  Add{" "}
                  <span className="font-mono font-semibold text-studio-ink tabular-nums">
                    {formatPrice(freeShippingThreshold - subtotal)}
                  </span>{" "}
                  more for free express shipping
                </div>
                <div className="h-1 w-full bg-studio-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-studio-ink rounded-full transition-all duration-300"
                    style={{ width: `${progressToFreeShipping}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-studio-border">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="h-12 w-12 mx-auto rounded-md bg-studio-subtle border border-studio-border flex items-center justify-center text-studio-ink-muted">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-studio-ink">
                    Your bag is empty
                  </h3>
                  <p className="text-xs text-studio-ink-secondary">
                    Browse our catalog to add hardware to your bag.
                  </p>
                </div>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    closeDrawer();
                    router.push("/products");
                  }}
                >
                  Browse Catalog
                </Button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-1">
                  <div className="relative h-20 w-20 rounded-md bg-studio-subtle border border-studio-border overflow-hidden flex-shrink-0">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productTitle}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-studio-ink-muted">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={closeDrawer}
                      className="text-sm font-semibold text-studio-ink hover:text-studio-signal truncate block transition-colors"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="text-xs text-studio-ink-muted truncate">{item.variantName}</p>
                    <p className="font-mono text-sm font-semibold text-studio-ink tabular-nums">
                      {formatPrice(item.price)}
                    </p>

                    <div className="flex items-center justify-between pt-1.5">
                      <div className="inline-flex items-center border border-studio-border rounded-md bg-studio-canvas">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={isLoading}
                          className="text-studio-ink-secondary hover:text-studio-ink px-2 py-1 disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs font-medium text-studio-ink w-6 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={isLoading || item.quantity >= item.stock}
                          className="text-studio-ink-secondary hover:text-studio-ink px-2 py-1 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={isLoading}
                        className="text-studio-ink-muted hover:text-[#b93226] p-1 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Summary */}
          {items.length > 0 && (
            <div className="border-t border-studio-border p-6 bg-studio-canvas space-y-4">
              {cart?.couponCode ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-md bg-[#ebf5ef] border border-[#c3e3d1] text-xs">
                  <div className="flex items-center gap-2 text-[#1b6b46]">
                    <Tag className="h-3.5 w-3.5" />
                    <span>
                      Code <strong className="font-mono">{cart.couponCode}</strong> applied
                    </span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    disabled={isLoading}
                    className="text-studio-ink-secondary hover:text-[#b93226]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. TECH10)"
                      className="flex-1 bg-white border border-studio-border-strong rounded-md px-3 py-1.5 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink uppercase font-mono"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      disabled={isApplyingCoupon || !couponInput.trim()}
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-[#b93226]">{couponError}</p>
                  )}
                </form>
              )}

              <div className="space-y-1.5 text-xs text-studio-ink-secondary pt-2 border-t border-studio-border">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-studio-ink tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1b6b46]">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-studio-ink">
                    {subtotal >= freeShippingThreshold ? "Free" : "Calculated at checkout"}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-studio-ink pt-2.5 border-t border-studio-border">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <Button
                  variant="default"
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-studio-ink-muted">
                  <Lock className="h-3 w-3" />
                  <span>Encrypted Stripe checkout</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
