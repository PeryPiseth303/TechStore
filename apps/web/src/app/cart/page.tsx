"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Tag,
  X,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";
import { useCart } from "../../lib/cart-context";
import { formatPrice } from "../../lib/utils";
import { Button } from "@techstore/ui";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    isLoading,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = cart?.discount || 0;
  const shippingFee = subtotal - discount >= 10000 ? 0 : 1500;
  const tax = Math.round((subtotal - discount) * 0.08);
  const total = Math.max(0, subtotal - discount + shippingFee + tax);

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

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <div className="h-20 w-20 mx-auto rounded-full bg-void-900 border border-white/10 flex items-center justify-center text-neutral-600">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-white font-display">
            Your Cart is Empty
          </h1>
          <p className="text-sm text-neutral-400 max-w-sm mx-auto">
            You haven&apos;t added any flagship hardware to your cart yet.
          </p>
        </div>
        <div className="pt-2">
          <Link href="/products">
            <Button variant="glow" size="lg">
              Explore Catalog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
          Shopping Cart ({cart?.itemCount || 0})
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Review your hardware selections and configure shipping options.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items Table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden divide-y divide-white/5">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="relative h-20 w-20 rounded-xl bg-void-850 border border-white/5 overflow-hidden flex-shrink-0">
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

                  <div className="space-y-1 min-w-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="text-base font-bold text-white hover:text-primary-400 truncate block transition-colors"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="text-xs text-neutral-400 truncate">
                      {item.variantName}
                    </p>
                    <p className="text-sm font-semibold text-white font-mono sm:hidden">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                {/* Right controls on desktop */}
                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-6">
                  {/* Unit Price */}
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-bold text-white font-mono">
                      {formatPrice(item.price)}
                    </div>
                    <div className="text-[10px] text-neutral-500">per unit</div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center space-x-2 border border-white/10 rounded-xl bg-void-850 px-2.5 py-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={isLoading}
                      className="text-neutral-400 hover:text-white p-0.5 disabled:opacity-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-xs font-bold text-white font-mono w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={isLoading || item.quantity >= item.stock}
                      className="text-neutral-400 hover:text-white p-0.5 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Total Line Price */}
                  <div className="text-right">
                    <div className="text-base font-extrabold text-white font-mono">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>

                  {/* Delete Item */}
                  <button
                    onClick={() => removeItem(item.id)}
                    disabled={isLoading}
                    className="text-neutral-500 hover:text-rose-400 p-1.5 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <Link
              href="/products"
              className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center transition-colors"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Right Column: Summary & Checkout */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-display">
              Order Summary
            </h3>

            {/* Promo Coupon Box */}
            {cart?.couponCode ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/20 text-xs">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <Tag className="h-4 w-4" />
                  <span>Promo <strong>{cart.couponCode}</strong> applied</span>
                </div>
                <button
                  onClick={removeCoupon}
                  disabled={isLoading}
                  className="text-neutral-400 hover:text-rose-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (TECH10)"
                    className="flex-1 bg-void-850 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 uppercase"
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
                  <p className="text-xs text-rose-400">{couponError}</p>
                )}
              </form>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-xs text-neutral-400 pt-2 border-t border-white/5">
              <div className="flex justify-between">
                <span>Hardware Subtotal</span>
                <span className="font-mono text-white">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promotional Savings</span>
                  <span className="font-mono">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Insured Express Shipping</span>
                <span className="font-mono text-white">
                  {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Sales Tax (8%)</span>
                <span className="font-mono text-white">{formatPrice(tax)}</span>
              </div>

              <div className="flex justify-between text-base font-extrabold text-white pt-4 border-t border-white/10">
                <span>Total Due</span>
                <span className="font-mono text-primary-400 text-lg">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <Button
              variant="glow"
              size="lg"
              className="w-full group"
              onClick={() => router.push("/checkout")}
            >
              Proceed to Secure Checkout
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>

            {/* Trust Features */}
            <div className="space-y-2 pt-2 border-t border-white/5 text-[11px] text-neutral-400">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Zero card storage. Stripe Level 1 PCI-DSS compliant.</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="h-4 w-4 text-primary-400" />
                <span>Express courier tracking dispatched within 24 hours.</span>
              </div>
              <div className="flex items-center space-x-2">
                <RotateCcw className="h-4 w-4 text-accent-violet" />
                <span>30 days no-questions-asked refund policy.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
