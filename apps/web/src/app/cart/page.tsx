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
      setCouponError(err.message || "Invalid coupon code");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <div className="h-14 w-14 mx-auto rounded-md bg-white border border-studio-border flex items-center justify-center text-studio-ink-muted">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-studio-ink">
            Your bag is empty
          </h1>
          <p className="text-sm text-studio-ink-secondary">
            Explore the catalog to add hardware to your order.
          </p>
        </div>
        <div className="pt-2">
          <Link href="/products">
            <Button variant="default" size="lg">
              Browse Catalog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-studio-border">
        <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
          Bag Review
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight mt-1">
          Shopping Cart ({cart?.itemCount || 0})
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Line Items */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-lg bg-white border border-studio-border overflow-hidden divide-y divide-studio-border">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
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

                  <div className="space-y-1 min-w-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-display text-base font-semibold text-studio-ink hover:text-studio-signal truncate block transition-colors"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="text-xs text-studio-ink-muted truncate">
                      {item.variantName}
                    </p>
                    <p className="font-mono text-sm font-semibold text-studio-ink sm:hidden tabular-nums">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
                  <div className="text-right hidden sm:block">
                    <div className="font-mono text-sm font-medium text-studio-ink tabular-nums">
                      {formatPrice(item.price)}
                    </div>
                    <div className="text-[10px] text-studio-ink-muted">each</div>
                  </div>

                  <div className="inline-flex items-center border border-studio-border-strong rounded-md bg-studio-canvas">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={isLoading}
                      className="text-studio-ink-secondary hover:text-studio-ink px-2 py-1.5 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-mono text-xs font-semibold text-studio-ink w-6 text-center tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={isLoading || item.quantity >= item.stock}
                      className="text-studio-ink-secondary hover:text-studio-ink px-2 py-1.5 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[84px]">
                    <div className="font-mono text-sm font-semibold text-studio-ink tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    disabled={isLoading}
                    className="text-studio-ink-muted hover:text-[#b93226] p-1 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href="/products"
              className="text-xs font-medium text-studio-ink-secondary hover:text-studio-ink inline-flex items-center transition-colors"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-lg bg-white border border-studio-border p-6 space-y-5">
            <h3 className="font-display text-base font-semibold text-studio-ink">
              Order Summary
            </h3>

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
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (TECH10)"
                    className="flex-1 bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-xs font-mono text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink uppercase"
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
                  <p className="text-xs text-[#b93226]">{couponError}</p>
                )}
              </form>
            )}

            <div className="space-y-2 text-xs text-studio-ink-secondary pt-3 border-t border-studio-border">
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
                <span>Express Shipping</span>
                <span className="font-mono text-studio-ink tabular-nums">
                  {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span className="font-mono text-studio-ink tabular-nums">{formatPrice(tax)}</span>
              </div>

              <div className="flex justify-between text-base font-semibold text-studio-ink pt-4 border-t border-studio-border">
                <span>Total</span>
                <span className="font-mono text-lg tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            <Button
              variant="default"
              size="lg"
              className="w-full"
              onClick={() => router.push("/checkout")}
            >
              Proceed to Checkout
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="space-y-2 pt-3 border-t border-studio-border text-xs text-studio-ink-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-studio-ink flex-shrink-0" />
                <span>Encrypted payment handled by Stripe</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-3.5 w-3.5 text-studio-ink flex-shrink-0" />
                <span>Tracked courier dispatch within 24 hours</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5 text-studio-ink flex-shrink-0" />
                <span>30-day returns with no restocking fee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
