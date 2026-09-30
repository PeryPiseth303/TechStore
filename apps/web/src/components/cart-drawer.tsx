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
  ShieldCheck,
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
      setCouponError(err.message || "Failed to apply coupon");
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
  const freeShippingThreshold = 10000; // $100
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-void-950/70 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-void-900 border-l border-white/10 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-void-850">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-primary-400" />
              <h2 className="text-lg font-bold text-white font-display">
                Your Cart ({cart?.itemCount || 0})
              </h2>
            </div>
            <button
              onClick={closeDrawer}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="px-6 py-3 bg-void-800/80 border-b border-white/5">
            {subtotal >= freeShippingThreshold ? (
              <div className="flex items-center text-xs text-emerald-400 font-medium">
                <CheckCircle2 className="h-4 w-4 mr-1.5 flex-shrink-0" />
                You unlocked FREE Insured Express Shipping!
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-xs text-neutral-300">
                  Add <span className="font-semibold text-white">{formatPrice(freeShippingThreshold - subtotal)}</span> more for free shipping
                </div>
                <div className="h-1.5 w-full bg-void-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-accent-cyan rounded-full transition-all duration-300"
                    style={{ width: `${progressToFreeShipping}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="h-16 w-16 mx-auto rounded-full bg-void-800 border border-white/5 flex items-center justify-center text-neutral-600">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-white">Your cart is empty</h3>
                  <p className="text-xs text-neutral-400">
                    Discover cutting-edge technology and add items to your cart.
                  </p>
                </div>
                <Button
                  variant="glow"
                  size="sm"
                  onClick={() => {
                    closeDrawer();
                    router.push("/products");
                  }}
                >
                  Explore Catalog
                </Button>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex space-x-4 p-3 rounded-xl bg-void-800/50 border border-white/5 group relative"
                >
                  <div className="relative h-20 w-20 rounded-lg bg-void-700 border border-white/5 overflow-hidden flex-shrink-0">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productTitle}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-neutral-600">
                        <ShoppingBag className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={closeDrawer}
                      className="text-sm font-semibold text-white hover:text-primary-400 truncate block transition-colors"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="text-xs text-neutral-400 truncate">{item.variantName}</p>
                    <p className="text-sm font-semibold text-white font-mono">
                      {formatPrice(item.price)}
                    </p>

                    {/* Quantity Stepper */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center space-x-2 border border-white/10 rounded-lg bg-void-900 px-2 py-0.5">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={isLoading}
                          className="text-neutral-400 hover:text-white p-0.5 disabled:opacity-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-semibold text-white w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={isLoading || item.quantity >= item.stock}
                          className="text-neutral-400 hover:text-white p-0.5 disabled:opacity-50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={isLoading}
                        className="text-neutral-500 hover:text-rose-400 p-1 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Totals */}
          {items.length > 0 && (
            <div className="border-t border-white/10 p-6 bg-void-850 space-y-4">
              {/* Coupon Code Section */}
              {cart?.couponCode ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-xs">
                  <div className="flex items-center space-x-2 text-emerald-400">
                    <Tag className="h-3.5 w-3.5" />
                    <span>Coupon <strong>{cart.couponCode}</strong> applied</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    disabled={isLoading}
                    className="text-neutral-400 hover:text-rose-400"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. TECH10)"
                      className="flex-1 bg-void-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 uppercase"
                    />
                    <Button
                      type="submit"
                      variant="glass"
                      size="sm"
                      disabled={isApplyingCoupon || !couponInput.trim()}
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-rose-400">{couponError}</p>
                  )}
                </form>
              )}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-neutral-400 pt-2 border-t border-white/5">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-white">
                    {subtotal >= freeShippingThreshold ? "Free" : "Calculated at checkout"}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/5">
                  <span>Total</span>
                  <span className="font-mono text-primary-400 text-base">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <div className="space-y-2 pt-2">
                <Button
                  variant="glow"
                  size="lg"
                  className="w-full group"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <div className="flex items-center justify-center space-x-1.5 text-[11px] text-neutral-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Stripe encrypted 256-bit checkout</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
