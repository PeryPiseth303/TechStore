"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  Search,
  Truck,
  RotateCcw,
  CheckCircle2,
  Clock,
  Package,
  AlertCircle,
  X,
  ChevronRight,
  User,
  MapPin,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { adminApi } from "../../lib/admin-api";
import { formatPrice } from "../../lib/utils";
import { useAdminAuth } from "../../lib/auth-context";
import { Button } from "@techstore/ui";

const ORDER_STATUSES = [
  "ALL",
  "PENDING",
  "PAID",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "REFUNDED",
  "CANCELLED",
] as const;

export default function AdminOrdersPage() {
  const { hasRole } = useAdminAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [trackingNumber, setTrackingNumber] = useState<string>("");
  const [carrier, setCarrier] = useState<string>("");
  const [internalNotes, setInternalNotes] = useState<string>("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [refundAmount, setRefundAmount] = useState<string>("");
  const [refundReason, setRefundReason] = useState<string>("");
  const [isRefunding, setIsRefunding] = useState(false);
  const [refundSuccess, setRefundSuccess] = useState<string | null>(null);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchOrders = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const params: Record<string, any> = { page, limit: 15 };
        if (statusFilter !== "ALL") params.status = statusFilter;
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const data = await adminApi.orders.list(params);
        setOrders(data.orders || []);
        setPagination(
          data.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 },
        );
      } catch (err: any) {
        console.error("Failed to load orders:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [statusFilter, searchTerm],
  );

  useEffect(() => {
    fetchOrders(1);
  }, [fetchOrders]);

  const handleOpenDetails = (order: any) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setTrackingNumber(order.trackingNumber || "");
    setCarrier(order.carrier || "");
    setInternalNotes(order.internalNotes || "");
    setRefundAmount((order.total / 100).toFixed(2));
    setRefundReason("");
    setRefundSuccess(null);
    setStatusSuccess(null);
    setErrorMessage(null);
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    setIsUpdatingStatus(true);
    setStatusSuccess(null);
    setErrorMessage(null);

    try {
      const updated = await adminApi.orders.updateStatus(selectedOrder.id, {
        status: newStatus,
        trackingNumber: trackingNumber.trim() || undefined,
        carrier: carrier.trim() || undefined,
        internalNotes: internalNotes.trim() || undefined,
      });

      setStatusSuccess("Fulfillment details updated.");
      setSelectedOrder(updated);
      fetchOrders(pagination.page);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to update order status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    if (
      !confirm(
        `Issue a refund of $${refundAmount} for order ${selectedOrder.orderNumber}? This executes immediately via Stripe.`,
      )
    ) {
      return;
    }

    setIsRefunding(true);
    setRefundSuccess(null);
    setErrorMessage(null);

    try {
      const amountInCents = Math.round(parseFloat(refundAmount) * 100);
      const res = await adminApi.payments.refund({
        orderId: selectedOrder.id,
        amount: isNaN(amountInCents) ? undefined : amountInCents,
        reason: refundReason.trim() || "Requested by admin operator",
      });

      setRefundSuccess(
        `Refund of ${formatPrice(res.refundedAmount || selectedOrder.total)} processed.`,
      );
      const refreshed = await adminApi.orders.byId(selectedOrder.id);
      setSelectedOrder(refreshed);
      fetchOrders(pagination.page);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to process Stripe refund.");
    } finally {
      setIsRefunding(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
      case "SHIPPED":
        return "bg-[#edf3fa] text-[#26538d] border border-[#c8d9ee]";
      case "PACKED":
        return "bg-studio-subtle text-studio-ink border border-studio-border-strong";
      case "DELIVERED":
        return "bg-[#ebf5ef] text-[#1b6b46] border border-[#c3e3d1]";
      case "REFUNDED":
      case "PENDING":
        return "bg-[#fbf3e7] text-[#9a5b13] border border-[#edd4b0]";
      case "CANCELLED":
        return "bg-[#fceeeb] text-[#b93226] border border-[#f0c6c1]";
      default:
        return "bg-studio-subtle text-studio-ink-secondary border border-studio-border";
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-[#ebf5ef] text-[#1b6b46]";
      case "REFUNDED":
      case "PARTIALLY_REFUNDED":
        return "bg-[#fbf3e7] text-[#9a5b13]";
      case "FAILED":
        return "bg-[#fceeeb] text-[#b93226]";
      default:
        return "bg-studio-subtle text-studio-ink-muted";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-studio-border">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
            Fulfillment
          </div>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Orders &amp; Transactions
          </h2>
          <p className="text-xs text-studio-ink-secondary mt-1">
            Update fulfillment states, attach courier tracking numbers, and manage Stripe refunds.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(pagination.page)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-studio-subtle text-studio-ink text-xs border border-studio-border transition-colors w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ORDER_STATUSES.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-medium whitespace-nowrap transition-colors border ${
                statusFilter === status
                  ? "bg-studio-ink text-studio-canvas border-studio-ink"
                  : "bg-white border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="h-4 w-4 text-studio-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order #, email, customer..."
            className="w-full bg-white border border-studio-border-strong rounded-md pl-9 pr-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-lg bg-white border border-studio-border overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
            <p className="text-xs text-studio-ink-muted">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <ShoppingBag className="h-8 w-8 mx-auto text-studio-ink-muted" />
            <div className="text-sm font-semibold text-studio-ink">No orders found</div>
            <p className="text-xs text-studio-ink-secondary">
              No orders match the current filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-studio-border bg-studio-canvas text-studio-ink-muted font-mono text-[11px] uppercase">
                  <th className="p-4 font-medium">Order</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Items</th>
                  <th className="p-4 font-medium">Total</th>
                  <th className="p-4 font-medium">Fulfillment</th>
                  <th className="p-4 font-medium">Payment</th>
                  <th className="p-4 font-medium text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-studio-border">
                {orders.map((o) => {
                  const customerEmail = o.user?.email || o.guestEmail || "Guest";
                  const customerName =
                    o.shippingAddress?.fullName ||
                    o.user?.name ||
                    customerEmail.split("@")[0];
                  const itemCount =
                    o.items?.reduce((sum: number, it: any) => sum + it.quantity, 0) || 0;

                  return (
                    <tr key={o.id} className="hover:bg-studio-canvas/50 transition-colors">
                      <td className="p-4">
                        <div className="font-mono font-semibold text-studio-ink">
                          {o.orderNumber}
                        </div>
                        <div className="text-[10px] text-studio-ink-muted flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {new Date(o.createdAt).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-medium text-studio-ink">{customerName}</div>
                        <div className="text-[10px] text-studio-ink-muted truncate max-w-xs font-mono">
                          {customerEmail}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="text-studio-ink font-medium">
                          {itemCount} {itemCount === 1 ? "unit" : "units"}
                        </div>
                        <div className="text-[11px] text-studio-ink-muted truncate max-w-[200px]">
                          {o.items?.[0]?.productTitle || "Standard shipment"}
                          {o.items?.length > 1 && ` +${o.items.length - 1} more`}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-semibold text-studio-ink tabular-nums">
                        {formatPrice(o.total)}
                      </td>

                      <td className="p-4">
                        <span
                          className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase ${getStatusBadge(
                            o.status,
                          )}`}
                        >
                          {o.status}
                        </span>
                        {o.trackingNumber && (
                          <div className="text-[10px] text-studio-ink-muted font-mono flex items-center gap-1 mt-1">
                            <Truck className="h-3 w-3" />
                            {o.carrier ? `${o.carrier}: ` : ""}
                            {o.trackingNumber}
                          </div>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase ${getPaymentStatusBadge(
                            o.paymentStatus,
                          )}`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(o)}
                          className="px-2.5 py-1.5 rounded-md bg-studio-canvas hover:bg-studio-subtle text-studio-ink font-medium text-xs border border-studio-border transition-colors inline-flex items-center gap-1"
                        >
                          <span>Inspect</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-studio-border flex items-center justify-between text-xs text-studio-ink-muted bg-studio-canvas">
            <div>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} orders)
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchOrders(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchOrders(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Order Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-studio-ink/40 backdrop-blur-[2px] animate-fade-in">
          <div className="h-full w-full max-w-2xl bg-white border-l border-studio-border shadow-studio-lg flex flex-col overflow-hidden animate-slide-left">
            <div className="p-6 border-b border-studio-border flex items-center justify-between bg-studio-canvas">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-mono text-lg font-semibold text-studio-ink">
                    {selectedOrder.orderNumber}
                  </h3>
                  <span
                    className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase ${getStatusBadge(
                      selectedOrder.status,
                    )}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="text-xs text-studio-ink-muted flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {new Date(selectedOrder.createdAt).toLocaleString("en-US", {
                      dateStyle: "full",
                      timeStyle: "medium",
                    })}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-md text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {statusSuccess && (
                <div className="p-3 rounded-md bg-[#ebf5ef] border border-[#c3e3d1] text-[#1b6b46] text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>{statusSuccess}</span>
                </div>
              )}
              {refundSuccess && (
                <div className="p-3 rounded-md bg-[#ebf5ef] border border-[#c3e3d1] text-[#1b6b46] text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>{refundSuccess}</span>
                </div>
              )}
              {errorMessage && (
                <div className="p-3 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Customer & Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-md bg-studio-canvas border border-studio-border space-y-1.5">
                  <div className="font-mono text-[10px] font-semibold text-studio-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    <span>Customer</span>
                  </div>
                  <div className="text-sm font-semibold text-studio-ink">
                    {selectedOrder.shippingAddress?.fullName ||
                      selectedOrder.user?.name ||
                      "Customer"}
                  </div>
                  <div className="text-xs text-studio-ink-secondary font-mono break-all">
                    {selectedOrder.user?.email || selectedOrder.guestEmail || "No email"}
                  </div>
                  <div className="text-[11px] text-studio-ink-muted">
                    {selectedOrder.userId ? "Registered Account" : "Guest Checkout"}
                  </div>
                </div>

                <div className="p-4 rounded-md bg-studio-canvas border border-studio-border space-y-1.5">
                  <div className="font-mono text-[10px] font-semibold text-studio-ink-muted uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Shipping Destination</span>
                  </div>
                  {selectedOrder.shippingAddress ? (
                    <div className="text-xs text-studio-ink-secondary space-y-0.5">
                      <div>{selectedOrder.shippingAddress.line1}</div>
                      {selectedOrder.shippingAddress.line2 && (
                        <div>{selectedOrder.shippingAddress.line2}</div>
                      )}
                      <div>
                        {selectedOrder.shippingAddress.city},{" "}
                        {selectedOrder.shippingAddress.state}{" "}
                        {selectedOrder.shippingAddress.postalCode}
                      </div>
                      <div className="text-studio-ink-muted">
                        {selectedOrder.shippingAddress.country}
                        {selectedOrder.shippingAddress.phone &&
                          ` · ${selectedOrder.shippingAddress.phone}`}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-studio-ink-muted italic">
                      No shipping address recorded.
                    </div>
                  )}
                </div>
              </div>

              {/* Line Items */}
              <div className="rounded-md bg-white border border-studio-border overflow-hidden">
                <div className="p-3.5 border-b border-studio-border bg-studio-canvas font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  <span>Items ({selectedOrder.items?.length || 0})</span>
                </div>

                <div className="divide-y divide-studio-border">
                  {selectedOrder.items?.map((item: any) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-11 w-11 rounded bg-studio-subtle border border-studio-border overflow-hidden flex-shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.productTitle}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-studio-ink-muted">
                              <Package className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-studio-ink truncate">
                            {item.productTitle}
                          </div>
                          <div className="text-[11px] text-studio-ink-muted">
                            {item.variantName}
                          </div>
                          <div className="text-[10px] text-studio-ink-muted font-mono">
                            Qty {item.quantity} × {formatPrice(item.price)}
                          </div>
                        </div>
                      </div>

                      <div className="font-mono text-xs font-semibold text-studio-ink tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-studio-canvas border-t border-studio-border space-y-1.5 text-xs">
                  <div className="flex justify-between text-studio-ink-secondary">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-[#1b6b46]">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-studio-ink-secondary">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums">{formatPrice(selectedOrder.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-studio-ink-secondary">
                    <span>Tax</span>
                    <span className="font-mono tabular-nums">{formatPrice(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-studio-ink pt-2 border-t border-studio-border">
                    <span>Total Paid</span>
                    <span className="font-mono tabular-nums">{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Fulfillment Form */}
              {hasRole(["SUPER_ADMIN", "MANAGER", "SUPPORT"]) && (
                <form
                  onSubmit={handleStatusUpdate}
                  className="rounded-md bg-studio-canvas border border-studio-border p-5 space-y-4"
                >
                  <div className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5" />
                    <span>Fulfillment &amp; Dispatch</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                        Status
                      </label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink focus:outline-none focus:border-studio-ink"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="PACKED">PACKED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                        Carrier
                      </label>
                      <input
                        type="text"
                        placeholder="UPS Ground, FedEx, DHL"
                        value={carrier}
                        onChange={(e) => setCarrier(e.target.value)}
                        className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                      Tracking Number
                    </label>
                    <input
                      type="text"
                      placeholder="1Z9999999999999999"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted font-mono focus:outline-none focus:border-studio-ink"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                      Internal Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Warehouse or support notes..."
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="default"
                    size="sm"
                    disabled={isUpdatingStatus}
                    className="w-full text-xs"
                  >
                    {isUpdatingStatus ? "Updating..." : "Save Fulfillment Updates"}
                  </Button>
                </form>
              )}

              {/* Stripe Refund */}
              {hasRole(["SUPER_ADMIN", "MANAGER"]) &&
                selectedOrder.paymentStatus !== "REFUNDED" &&
                selectedOrder.paymentStatus !== "UNPAID" && (
                  <form
                    onSubmit={handleRefund}
                    className="rounded-md bg-[#fceeeb]/60 border border-[#f0c6c1] p-5 space-y-4"
                  >
                    <div className="font-mono text-[11px] font-semibold text-[#b93226] uppercase tracking-wider flex items-center gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Issue Stripe Refund</span>
                    </div>

                    <p className="text-xs text-studio-ink-secondary">
                      Refunds execute against Payment Intent{" "}
                      <span className="font-mono text-studio-ink">
                        {selectedOrder.stripePaymentIntentId || "Direct"}
                      </span>{" "}
                      and automatically restore stock.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                          Amount (USD)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          max={(selectedOrder.total / 100).toFixed(2)}
                          value={refundAmount}
                          onChange={(e) => setRefundAmount(e.target.value)}
                          className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink font-mono focus:outline-none focus:border-[#b93226]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                          Reason
                        </label>
                        <input
                          type="text"
                          placeholder="Customer return, defective unit"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="w-full bg-white border border-studio-border-strong rounded-md px-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-[#b93226]"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="destructive"
                      size="sm"
                      disabled={isRefunding}
                      className="w-full text-xs gap-2"
                    >
                      {isRefunding ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Processing Refund...</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Issue Refund (${refundAmount})</span>
                        </>
                      )}
                    </Button>
                  </form>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
