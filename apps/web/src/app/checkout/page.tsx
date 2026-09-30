"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Lock,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useCart } from "../../lib/cart-context";
import { api } from "../../lib/api";
import { formatPrice } from "../../lib/utils";
import { Button } from "@techstore/ui";

const checkoutSchema = z.object({
  email: z.string().email("Enter a valid email address for order receipts"),
  fullName: z.string().min(2, "Full legal name is required"),
  phone: z.string().min(7, "Valid phone number required for courier dispatch"),
  line1: z.string().min(4, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State or Province is required"),
  postalCode: z.string().min(3, "Postal or ZIP code is required"),
  country: z.string().length(2, "2-letter ISO country code"),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;
  const discount = cart?.discount || 0;
  const shippingFee = subtotal - discount >= 10000 ? 0 : 1500;
  const tax = Math.round((subtotal - discount) * 0.08);
  const total = Math.max(0, subtotal - discount + shippingFee + tax);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      country: "US",
    },
  });

  const onSubmit = async (values: CheckoutFormValues) => {
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      // 1. Create Order on the backend (recomputed from active cart items)
      const order = await api.orders.create({
        guestEmail: values.email,
        shippingAddress: {
          fullName: values.fullName,
          line1: values.line1,
          line2: values.line2 || null,
          city: values.city,
          state: values.state,
          postalCode: values.postalCode,
          country: values.country,
          phone: values.phone,
        },
      });

      // 2. Request Stripe Checkout Session
      const session = await api.payments.createCheckoutSession(order.id);

      // 3. Redirect to Stripe Checkout or local success page in mock mode
      if (session.url) {
        window.location.href = session.url;
      } else {
        router.push(
          `/checkout/success?session_id=${session.sessionId}&order_number=${session.orderNumber}`,
        );
      }
    } catch (err: any) {
      console.error("Checkout submission failed:", err);
      setErrorMessage(
        err.message || "Failed to initialize payment. Please verify your items and try again.",
      );
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !isSubmitting) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Your cart is empty</h1>
        <p className="text-xs text-neutral-400">
          Add flagship devices before proceeding to the checkout portal.
        </p>
        <Link href="/products">
          <Button variant="glow" size="sm">
            Browse Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/10">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-white mb-1 transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Return to Cart</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-display">
            Secure Checkout
          </h1>
        </div>

        <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1.5 rounded-full">
          <ShieldCheck className="h-4 w-4" />
          <span>256-bit Encrypted Session</span>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact & Address Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Contact Details */}
            <div className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                1. Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-neutral-400">Email Address *</label>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="john@example.com"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.email && (
                    <p className="text-[11px] text-rose-400">{errors.email.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-neutral-400">Mobile Phone *</label>
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder="+1 (555) 019-2834"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-rose-400">{errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Shipping Destination */}
            <div className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
                2. Shipping Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-neutral-400">Full Legal Name *</label>
                  <input
                    type="text"
                    {...register("fullName")}
                    placeholder="Johnathan Doe"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-rose-400">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-neutral-400">Street Address *</label>
                  <input
                    type="text"
                    {...register("line1")}
                    placeholder="123 Silicon Boulevard"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.line1 && (
                    <p className="text-[11px] text-rose-400">{errors.line1.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs text-neutral-400">Apartment, Suite, Unit (Optional)</label>
                  <input
                    type="text"
                    {...register("line2")}
                    placeholder="Suite 400"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-neutral-400">City *</label>
                  <input
                    type="text"
                    {...register("city")}
                    placeholder="San Francisco"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.city && (
                    <p className="text-[11px] text-rose-400">{errors.city.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-neutral-400">State / Region *</label>
                  <input
                    type="text"
                    {...register("state")}
                    placeholder="California"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
                  />
                  {errors.state && (
                    <p className="text-[11px] text-rose-400">{errors.state.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-neutral-400">Postal / ZIP Code *</label>
                  <input
                    type="text"
                    {...register("postalCode")}
                    placeholder="94107"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 font-mono"
                  />
                  {errors.postalCode && (
                    <p className="text-[11px] text-rose-400">{errors.postalCode.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-neutral-400">Country Code *</label>
                  <input
                    type="text"
                    maxLength={2}
                    {...register("country")}
                    placeholder="US"
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 uppercase font-mono"
                  />
                  {errors.country && (
                    <p className="text-[11px] text-rose-400">{errors.country.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Payment Method Info */}
            <div className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-3">
              <div className="flex items-center space-x-2 text-sm font-bold text-white uppercase tracking-wider font-display">
                <CreditCard className="h-4 w-4 text-primary-400" />
                <span>3. Payment with Stripe Checkout</span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                You will be securely redirected to Stripe&apos;s encrypted checkout portal to complete payment via Credit Card, Apple Pay, or Google Pay. We never store or touch sensitive card information.
              </p>
            </div>
          </div>

          {/* Right Column: Order Review Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-6 sticky top-24">
              <h3 className="text-base font-bold text-white font-display">
                Order Review ({items.length} items)
              </h3>

              {/* Items List */}
              <div className="max-h-60 overflow-y-auto space-y-3 pr-1 divide-y divide-white/5">
                {items.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="relative h-12 w-12 rounded-lg bg-void-850 border border-white/5 overflow-hidden flex-shrink-0">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.productTitle}
                            fill
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate max-w-[160px]">
                          {item.productTitle}
                        </div>
                        <div className="text-[10px] text-neutral-400 truncate">
                          Qty: {item.quantity} • {item.variantName}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs font-mono font-bold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2 text-xs text-neutral-400 pt-4 border-t border-white/10">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span className="font-mono">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Insured Shipping</span>
                  <span className="font-mono text-white">
                    {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Sales Tax</span>
                  <span className="font-mono text-white">{formatPrice(tax)}</span>
                </div>

                <div className="flex justify-between text-base font-extrabold text-white pt-4 border-t border-white/10">
                  <span>Total Amount</span>
                  <span className="font-mono text-primary-400 text-lg">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* Checkout Submit Button */}
              <Button
                type="submit"
                variant="glow"
                size="lg"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-1.5" />
                    <span>Proceed to Stripe Checkout</span>
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>

              <div className="text-center text-[11px] text-neutral-500">
                By placing your order you agree to our Terms of Sale and Privacy Policy.
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
