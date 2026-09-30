"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Truck,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../../lib/api";
import { formatPrice, formatDate } from "../../../lib/utils";
import { Button } from "@techstore/ui";

const STATUS_STEPS = [
  { key: "PENDING", label: "Order Placed", icon: Clock },
  { key: "PAID", label: "Payment Confirmed", icon: ShieldCheck },
  { key: "PACKED", label: "Packed in Facility", icon: Package },
  { key: "SHIPPED", label: "Shipped & In Transit", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: CheckCircle2 },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get("orderNumber") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) {
      setErrorMessage("Please provide both order number and matching email.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      const data = await api.orders.track(orderNumber.trim(), email.trim());
      setOrder(data);
    } catch (err: any) {
      setErrorMessage(
        err.message || "No order found matching this reference number and email.",
      );
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  const currentStepIndex = order
    ? STATUS_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-void-900 border border-white/10 text-xs text-primary-400 font-semibold uppercase tracking-wider">
          <Truck className="h-3.5 w-3.5" />
          <span>Real-Time Logistics Tracking</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
          Track Your Shipment
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400">
          Enter your order reference number and checkout email to monitor dispatch and courier status.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleTrack}
        className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-4 max-w-2xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Order Reference #</label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. ORD-2026-904231"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 uppercase font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Purchaser Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="glow"
          size="lg"
          disabled={isLoading}
          className="w-full flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              <span>Querying Courier Network...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Locate Order</span>
            </>
          )}
        </Button>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      {/* Order Tracking Timeline & Details */}
      {order && (
        <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-8 animate-fade-in">
          {/* Top Status Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
            <div>
              <div className="text-xs text-neutral-400">Order Reference</div>
              <div className="text-xl font-bold font-mono text-white">
                {order.orderNumber}
              </div>
              <div className="text-xs text-neutral-500 mt-0.5">
                Placed on {formatDate(order.createdAt)}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-neutral-400">Courier & Tracking</div>
              <div className="text-sm font-bold text-primary-400 font-mono">
                {order.carrier || "FedEx Express"} —{" "}
                {order.trackingNumber || "Assigned upon dispatch"}
              </div>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              Shipment Progress
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {STATUS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div
                    key={step.key}
                    className={`rounded-2xl p-4 border transition-all ${
                      isCurrent
                        ? "bg-primary-500/10 border-primary-500 shadow-glow-sm"
                        : isPassed
                        ? "bg-void-850 border-emerald-500/30 text-emerald-400"
                        : "bg-void-850/50 border-white/5 text-neutral-600"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 mb-2 ${
                        isCurrent
                          ? "text-primary-400"
                          : isPassed
                          ? "text-emerald-400"
                          : "text-neutral-600"
                      }`}
                    />
                    <div
                      className={`text-xs font-bold ${
                        isCurrent
                          ? "text-white"
                          : isPassed
                          ? "text-neutral-200"
                          : "text-neutral-600"
                      }`}
                    >
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shipping Destination & Line Items */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-white/10">
            {/* Address */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <MapPin className="h-4 w-4 text-primary-400" />
                <span>Delivery Address</span>
              </div>
              {order.shippingAddress && (
                <div className="text-xs text-neutral-300 leading-relaxed font-mono bg-void-850 p-4 rounded-xl border border-white/5">
                  <div className="font-bold text-white">
                    {order.shippingAddress.fullName}
                  </div>
                  <div>{order.shippingAddress.line1}</div>
                  {order.shippingAddress.line2 && (
                    <div>{order.shippingAddress.line2}</div>
                  )}
                  <div>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </div>
                  <div>{order.shippingAddress.country}</div>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <Package className="h-4 w-4 text-primary-400" />
                <span>Package Contents</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {(order.items || []).map((item: any) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-void-850 border border-white/5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {item.productTitle}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        Qty: {item.quantity} • {item.variantName}
                      </div>
                    </div>
                    <div className="font-mono font-bold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-white">Loading order tracking...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
