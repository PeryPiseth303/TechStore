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

      const session = await api.payments.createCheckoutSession(order.id);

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
        err.message || "Could not start checkout. Please review your items and try again.",
      );
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-studio-border">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs text-studio-ink-secondary hover:text-studio-ink mb-2 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Cart</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-studio-ink tracking-tight">
            Checkout
          </h1>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-[#1b6b46] bg-[#ebf5ef] border border-[#c3e3d1] px-3 py-1.5 rounded-md w-fit">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Encrypted Stripe Session</span>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-lg bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-3">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Contact */}
            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-4">
              <h3 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
                01 · Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="alex@example.com"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="text-[11px] text-[#b93226]">{errors.email.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder="+1 (555) 019-2834"
                    className={inputClass}
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-[#b93226]">{errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Shipping */}
            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-4">
              <h3 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
                02 · Shipping Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    {...register("fullName")}
                    placeholder="Alex Mercer"
                    className={inputClass}
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-[#b93226]">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    {...register("line1")}
                    placeholder="123 Market Street"
                    className={inputClass}
                  />
                  {errors.line1 && (
                    <p className="text-[11px] text-[#b93226]">{errors.line1.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Apartment, Suite, Unit (Optional)
                  </label>
                  <input
                    type="text"
                    {...register("line2")}
                    placeholder="Suite 400"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">City *</label>
                  <input
                    type="text"
                    {...register("city")}
                    placeholder="San Francisco"
                    className={inputClass}
                  />
                  {errors.city && (
                    <p className="text-[11px] text-[#b93226]">{errors.city.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    State / Region *
                  </label>
                  <input
                    type="text"
                    {...register("state")}
                    placeholder="California"
                    className={inputClass}
                  />
                  {errors.state && (
                    <p className="text-[11px] text-[#b93226]">{errors.state.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Postal / ZIP Code *
                  </label>
                  <input
                    type="text"
                    {...register("postalCode")}
                    placeholder="94107"
                    className={`${inputClass} font-mono`}
                  />
                  {errors.postalCode && (
                    <p className="text-[11px] text-[#b93226]">{errors.postalCode.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-studio-ink-secondary">
                    Country Code *
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    {...register("country")}
                    placeholder="US"
                    className={`${inputClass} uppercase font-mono`}
                  />
                  {errors.country && (
                    <p className="text-[11px] text-[#b93226]">{errors.country.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 3: Payment */}
            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
                <CreditCard className="h-4 w-4 text-studio-ink" />
                <span>03 · Payment</span>
              </div>
              <p className="text-xs text-studio-ink-secondary leading-relaxed">
                Payment is completed through Stripe Checkout (Card, Apple Pay, or Google Pay). Card details are handled directly by Stripe and never stored on our servers.
              </p>
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-5 sticky top-24">
              <h3 className="font-display text-base font-semibold text-studio-ink">
                Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
              </h3>

              {items.length === 0 ? (
                <div className="py-6 text-center space-y-3 border-y border-studio-border">
                  <p className="text-xs text-studio-ink-muted">Your bag is currently empty.</p>
                  <Link href="/products">
                    <Button variant="outline" size="sm">
                      Browse Catalog
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-3 pr-1 divide-y divide-studio-border">
                  {items.map((item) => (
                    <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-12 w-12 rounded bg-studio-subtle border border-studio-border overflow-hidden flex-shrink-0">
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
                          <div className="text-xs font-semibold text-studio-ink truncate max-w-[170px]">
                            {item.productTitle}
                          </div>
                          <div className="text-[11px] text-studio-ink-muted truncate">
                            Qty {item.quantity} · {item.variantName}
                          </div>
                        </div>
                      </div>

                      <div className="font-mono text-xs font-semibold text-studio-ink tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2 text-xs text-studio-ink-secondary pt-4 border-t border-studio-border">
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
                  <span>Insured Shipping</span>
                  <span className="font-mono text-studio-ink tabular-nums">
                    {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax</span>
                  <span className="font-mono text-studio-ink tabular-nums">{formatPrice(tax)}</span>
                </div>

                <div className="flex justify-between text-base font-semibold text-studio-ink pt-4 border-t border-studio-border">
                  <span>Total Due</span>
                  <span className="font-mono text-lg tabular-nums">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                variant="default"
                size="lg"
                disabled={isSubmitting || items.length === 0}
                className="w-full flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Continue to Payment</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-[11px] text-studio-ink-muted">
                By placing your order you agree to our Terms of Sale and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
