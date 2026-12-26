"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Truck, ArrowRight } from "lucide-react";
import { Button } from "@techstore/ui";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber =
    searchParams.get("order_number") ||
    searchParams.get("orderNumber") ||
    "ORD-2026-CONFIRMED";

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-8 animate-fade-in">
      <div className="h-14 w-14 mx-auto rounded-full bg-[#ebf5ef] border border-[#c3e3d1] flex items-center justify-center text-[#1b6b46]">
        <CheckCircle2 className="h-7 w-7" />
      </div>

      <div className="space-y-2.5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#1b6b46] font-semibold">
          Order Confirmed
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight">
          Thank you for your order
        </h1>

        <p className="text-sm text-studio-ink-secondary leading-relaxed">
          Payment has been received. A receipt and tracking number will be sent to your email once your shipment leaves our warehouse.
        </p>
      </div>

      <div className="rounded-lg bg-white border border-studio-border p-6 space-y-1.5">
        <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
          Order Reference
        </div>
        <div className="font-mono text-2xl font-semibold text-studio-ink tracking-wide">
          {orderNumber}
        </div>
        <div className="text-xs text-studio-ink-muted pt-1">
          Save this reference for shipment tracking and warranty service.
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href={`/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`}>
          <Button variant="default" size="lg" className="w-full sm:w-auto gap-2">
            <Truck className="h-4 w-4" />
            <span>Track Shipment</span>
          </Button>
        </Link>

        <Link href="/products">
          <Button variant="outline" size="lg" className="w-full sm:w-auto gap-2">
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
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-studio-ink-muted">
          Loading confirmation...
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
