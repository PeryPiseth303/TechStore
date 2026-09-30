"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Truck, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@techstore/ui";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order_number") || searchParams.get("orderNumber") || "ORD-2026-CONFIRMED";

  return (
    <div className="max-w-xl mx-auto px-4 py-16 sm:py-24 text-center space-y-8 animate-fade-in">
      {/* Animated Glowing Icon */}
      <div className="relative inline-flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-2xl animate-pulse" />
        <div className="relative h-20 w-20 rounded-full bg-void-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-glow-sm">
          <CheckCircle2 className="h-10 w-10" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/20 text-xs text-emerald-400 font-semibold">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Payment Verified & Confirmed</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
          Thank you for your order!
        </h1>

        <p className="text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">
          Your payment was processed securely. An email receipt with tracking updates and invoice details has been sent to your inbox.
        </p>
      </div>

      {/* Order Badge Box */}
      <div className="rounded-2xl bg-void-900 border border-white/10 p-6 space-y-2">
        <div className="text-xs uppercase tracking-wider text-neutral-400 font-semibold">
          Your Order Number
        </div>
        <div className="text-2xl font-mono font-extrabold text-primary-400 tracking-wider">
          {orderNumber}
        </div>
        <div className="text-[11px] text-neutral-500 pt-1">
          Keep this reference number for courier and warranty tracking.
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href={`/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`}>
          <Button variant="glow" size="lg" className="w-full sm:w-auto flex items-center space-x-2">
            <Truck className="h-4 w-4" />
            <span>Track Live Shipment</span>
          </Button>
        </Link>

        <Link href="/products">
          <Button variant="glass" size="lg" className="w-full sm:w-auto flex items-center space-x-2">
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-white">Loading order confirmation...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
