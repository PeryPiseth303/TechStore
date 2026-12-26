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
  { key: "PAID", label: "Paid", icon: ShieldCheck },
  { key: "PACKED", label: "Packed", icon: Package },
  { key: "SHIPPED", label: "In Transit", icon: Truck },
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
      setErrorMessage("Please enter both your order number and checkout email.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    try {
      const data = await api.orders.track(orderNumber.trim(), email.trim());
      setOrder(data);
    } catch (err: any) {
      setErrorMessage(
        err.message || "No order matched that reference number and email address.",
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
          Order Lookup
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight">
          Track Your Shipment
        </h1>
        <p className="text-sm text-studio-ink-secondary">
          Enter your order reference and email address to check dispatch and courier progress.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="rounded-lg bg-white border border-studio-border p-6 sm:p-8 space-y-4 max-w-2xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">
              Order Reference #
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="ORD-2026-904231"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink uppercase font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">
              Checkout Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="default"
          size="lg"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Looking up shipment...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>Locate Order</span>
            </>
          )}
        </Button>

        {errorMessage && (
          <div className="p-3 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      {order && (
        <div className="rounded-lg bg-white border border-studio-border p-6 sm:p-8 space-y-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-studio-border gap-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
                Order Reference
              </div>
              <div className="font-mono text-xl font-semibold text-studio-ink">
                {order.orderNumber}
              </div>
              <div className="text-xs text-studio-ink-muted mt-0.5">
                Placed on {formatDate(order.createdAt)}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
                Carrier &amp; Tracking
              </div>
              <div className="font-mono text-sm font-medium text-studio-ink mt-0.5">
                {order.carrier || "FedEx Express"} —{" "}
                {order.trackingNumber || "Assigned upon dispatch"}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-semibold text-studio-ink-muted uppercase tracking-wider">
              Fulfillment Timeline
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STATUS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div
                    key={step.key}
                    className={`rounded-md p-3.5 border transition-colors ${
                      isCurrent
                        ? "bg-studio-ink border-studio-ink text-studio-canvas"
                        : isPassed
                        ? "bg-[#ebf5ef] border-[#c3e3d1] text-[#1b6b46]"
                        : "bg-studio-canvas border-studio-border text-studio-ink-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4 mb-2" />
                    <div className="text-xs font-semibold">{step.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-studio-border">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-studio-ink-muted uppercase tracking-wider">
                <MapPin className="h-3.5 w-3.5" />
                <span>Destination</span>
              </div>
              {order.shippingAddress && (
                <div className="text-xs text-studio-ink-secondary leading-relaxed font-mono bg-studio-canvas p-4 rounded-md border border-studio-border">
                  <div className="font-semibold text-studio-ink">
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

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-studio-ink-muted uppercase tracking-wider">
                <Package className="h-3.5 w-3.5" />
                <span>Items</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {(order.items || []).map((item: any) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-md bg-studio-canvas border border-studio-border text-xs"
                  >
                    <div>
                      <div className="font-semibold text-studio-ink">
                        {item.productTitle}
                      </div>
                      <div className="text-[11px] text-studio-ink-muted">
                        Qty {item.quantity} · {item.variantName}
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-studio-ink tabular-nums">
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
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-studio-ink-muted">
          Loading order lookup...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
