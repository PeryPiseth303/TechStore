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

  // Selected Order for slide-over / details modal
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  // Status update form state
  const [newStatus, setNewStatus] = useState<string>("");
  const [trackingNumber, setTrackingNumber] = useState<string>("");
  const [carrier, setCarrier] = useState<string>("");
  const [internalNotes, setInternalNotes] = useState<string>("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Refund state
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
        const params: Record<string, any> = {
          page,
          limit: 15,
        };
        if (statusFilter !== "ALL") {
          params.status = statusFilter;
        }
        if (searchTerm.trim()) {
          params.search = searchTerm.trim();
        }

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

      setStatusSuccess("Order fulfillment details updated successfully.");
      setSelectedOrder(updated);
      // Refresh list in background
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
        `Are you sure you want to refund $${refundAmount} for order ${selectedOrder.orderNumber}? This will execute immediately via Stripe.`,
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
        `Refund of ${formatPrice(res.refundedAmount || selectedOrder.total)} processed successfully!`,
      );
      // Refresh selected order and table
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
        return "bg-blue-500/20 text-blue-400 border border-blue-500/30";
      case "PACKED":
        return "bg-purple-500/20 text-purple-400 border border-purple-500/30";
      case "SHIPPED":
        return "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30";
      case "DELIVERED":
        return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
      case "REFUNDED":
        return "bg-amber-500/20 text-amber-400 border border-amber-500/30";
      case "CANCELLED":
        return "bg-rose-500/20 text-rose-400 border border-rose-500/30";
      case "PENDING":
      default:
        return "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30";
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-emerald-500/10 text-emerald-400";
      case "REFUNDED":
      case "PARTIALLY_REFUNDED":
        return "bg-amber-500/10 text-amber-400";
      case "FAILED":
        return "bg-rose-500/10 text-rose-400";
      case "UNPAID":
      default:
        return "bg-neutral-500/10 text-neutral-400";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Order Fulfillment & Transactions
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Track order lifecycle, assign carrier tracking codes, update fulfillment, and issue Stripe refunds.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(pagination.page)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 text-neutral-300 text-xs border border-white/10 transition-colors w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        {/* Status filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {ORDER_STATUSES.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === status
                  ? "bg-primary-500 text-white shadow-lg shadow-primary-500/20"
                  : "bg-void-900 border border-white/10 text-neutral-400 hover:text-white hover:bg-void-850"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[280px]">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order #, email, customer..."
            className="w-full bg-void-900 border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden shadow-2xl">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
            <p className="text-xs text-neutral-400">Loading customer orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <ShoppingBag className="h-10 w-10 mx-auto text-neutral-600" />
            <div className="text-sm font-bold text-white">No orders found</div>
            <p className="text-xs text-neutral-400">
              There are no orders matching your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-void-850/60 text-neutral-400">
                  <th className="p-4 font-semibold">Order</th>
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Line Items</th>
                  <th className="p-4 font-semibold">Total Amount</th>
                  <th className="p-4 font-semibold">Order Status</th>
                  <th className="p-4 font-semibold">Payment</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((o) => {
                  const customerEmail = o.user?.email || o.guestEmail || "Guest";
                  const customerName =
                    o.shippingAddress?.fullName ||
                    o.user?.name ||
                    customerEmail.split("@")[0];
                  const itemCount =
                    o.items?.reduce((sum: number, it: any) => sum + it.quantity, 0) || 0;

                  return (
                    <tr key={o.id} className="hover:bg-white/2 transition-colors">
                      <td className="p-4">
                        <div className="font-mono font-bold text-white">
                          {o.orderNumber}
                        </div>
                        <div className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {new Date(o.createdAt).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-white">{customerName}</div>
                        <div className="text-[10px] text-neutral-400 truncate max-w-xs font-mono">
                          {customerEmail}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="text-white font-medium">
                          {itemCount} {itemCount === 1 ? "unit" : "units"}
                        </div>
                        <div className="text-[10px] text-neutral-500 truncate max-w-[200px]">
                          {o.items?.[0]?.productTitle || "Standard shipment"}
                          {o.items?.length > 1 && ` +${o.items.length - 1} more`}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-bold text-white text-sm">
                        {formatPrice(o.total)}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${getStatusBadge(
                            o.status,
                          )}`}
                        >
                          {o.status}
                        </span>
                        {o.trackingNumber && (
                          <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-1 mt-1">
                            <Truck className="h-3 w-3 text-neutral-500" />
                            {o.carrier ? `${o.carrier}: ` : ""}
                            {o.trackingNumber}
                          </div>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getPaymentStatusBadge(
                            o.paymentStatus,
                          )}`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(o)}
                          className="px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 text-white font-semibold text-xs border border-white/10 transition-colors inline-flex items-center gap-1"
                        >
                          <span>Manage</span>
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

        {/* Pagination footer */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400 bg-void-950/40">
            <div>
              Showing Page {pagination.page} of {pagination.totalPages} ({pagination.total} total orders)
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="glass"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchOrders(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="glass"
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

      {/* Selected Order Slide-Over / Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="h-full w-full max-w-2xl bg-void-900 border-l border-white/10 shadow-2xl flex flex-col overflow-hidden animate-slide-left">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-void-950/80">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-extrabold text-white font-mono">
                    {selectedOrder.orderNumber}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusBadge(
                      selectedOrder.status,
                    )}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="text-xs text-neutral-400 flex items-center space-x-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    Created:{" "}
                    {new Date(selectedOrder.createdAt).toLocaleString("en-US", {
                      dateStyle: "full",
                      timeStyle: "medium",
                    })}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Notifications */}
              {statusSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>{statusSuccess}</span>
                </div>
              )}
              {refundSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                  <span>{refundSuccess}</span>
                </div>
              )}
              {errorMessage && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Customer & Address Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer card */}
                <div className="p-4 rounded-2xl bg-void-850 border border-white/5 space-y-2">
                  <div className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-primary-400" />
                    <span>Customer Details</span>
                  </div>
                  <div className="text-sm font-bold text-white">
                    {selectedOrder.shippingAddress?.fullName ||
                      selectedOrder.user?.name ||
                      "Customer"}
                  </div>
                  <div className="text-xs text-neutral-400 font-mono break-all">
                    {selectedOrder.user?.email ||
                      selectedOrder.guestEmail ||
                      "No email recorded"}
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    Account: {selectedOrder.userId ? "Registered User" : "Guest Checkout"}
                  </div>
                </div>

                {/* Shipping address card */}
                <div className="p-4 rounded-2xl bg-void-850 border border-white/5 space-y-2">
                  <div className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-primary-400" />
                    <span>Shipping Address</span>
                  </div>
                  {selectedOrder.shippingAddress ? (
                    <div className="text-xs text-neutral-300 space-y-0.5">
                      <div>{selectedOrder.shippingAddress.line1}</div>
                      {selectedOrder.shippingAddress.line2 && (
                        <div>{selectedOrder.shippingAddress.line2}</div>
                      )}
                      <div>
                        {selectedOrder.shippingAddress.city},{" "}
                        {selectedOrder.shippingAddress.state}{" "}
                        {selectedOrder.shippingAddress.postalCode}
                      </div>
                      <div className="text-neutral-500">
                        {selectedOrder.shippingAddress.country}
                        {selectedOrder.shippingAddress.phone &&
                          ` • ${selectedOrder.shippingAddress.phone}`}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-neutral-500 italic">
                      Digital order or no shipping address recorded.
                    </div>
                  )}
                </div>
              </div>

              {/* Order Line Items */}
              <div className="rounded-2xl bg-void-850 border border-white/5 overflow-hidden">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-primary-400" />
                    <span>Purchased Items ({selectedOrder.items?.length || 0})</span>
                  </div>
                </div>

                <div className="divide-y divide-white/5">
                  {selectedOrder.items?.map((item: any) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="relative h-12 w-12 rounded-xl bg-void-900 border border-white/10 overflow-hidden flex-shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.productTitle}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-neutral-600">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {item.productTitle}
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            {item.variantName}
                          </div>
                          <div className="text-[10px] text-neutral-500 font-mono">
                            Qty: {item.quantity} × {formatPrice(item.price)}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs font-mono font-bold text-white text-right">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Financial Summary */}
                <div className="p-4 bg-void-950/60 border-t border-white/5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-neutral-400">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount</span>
                      <span className="font-mono">-{formatPrice(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-400">
                    <span>Shipping Fee</span>
                    <span className="font-mono">{formatPrice(selectedOrder.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Sales Tax</span>
                    <span className="font-mono">{formatPrice(selectedOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                    <span>Total Paid</span>
                    <span className="font-mono text-primary-400">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status & Fulfillment Update Form */}
              {hasRole(["SUPER_ADMIN", "MANAGER", "SUPPORT"]) && (
                <form
                  onSubmit={handleStatusUpdate}
                  className="rounded-2xl bg-void-850 border border-white/5 p-5 space-y-4"
                >
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-primary-400" />
                    <span>Fulfillment & Dispatch Workflow</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                        Order Status
                      </label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-primary-500"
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
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                        Carrier Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. UPS Ground, FedEx Express, DHL"
                        value={carrier}
                        onChange={(e) => setCarrier(e.target.value)}
                        className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      Tracking Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 1Z9999999999999999"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 font-mono focus:outline-none focus:border-primary-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                      Internal Staff Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Special packaging notes or support communications..."
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-primary-500 resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="glow"
                    size="sm"
                    disabled={isUpdatingStatus}
                    className="w-full text-xs"
                  >
                    {isUpdatingStatus ? (
                      <span className="flex items-center justify-center gap-1.5">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Updating Fulfillment...</span>
                      </span>
                    ) : (
                      "Save Fulfillment Updates"
                    )}
                  </Button>
                </form>
              )}

              {/* Stripe Refund Section (Restricted to SUPER_ADMIN, MANAGER) */}
              {hasRole(["SUPER_ADMIN", "MANAGER"]) &&
                selectedOrder.paymentStatus !== "REFUNDED" &&
                selectedOrder.paymentStatus !== "UNPAID" && (
                  <form
                    onSubmit={handleRefund}
                    className="rounded-2xl bg-void-850 border border-rose-500/20 p-5 space-y-4"
                  >
                    <div className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Issue Stripe Gateway Refund</span>
                    </div>

                    <p className="text-[11px] text-neutral-400">
                      Refunds are executed directly against the Stripe Payment Intent (
                      <span className="font-mono text-neutral-300">
                        {selectedOrder.stripePaymentIntentId || "Direct"}
                      </span>
                      ) and restock product inventory automatically.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                          Refund Amount (USD $)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          max={(selectedOrder.total / 100).toFixed(2)}
                          value={refundAmount}
                          onChange={(e) => setRefundAmount(e.target.value)}
                          className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                          Reason for Refund
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Customer return, Defective unit"
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="w-full bg-void-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isRefunding}
                      className="w-full py-2.5 px-4 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-900/30 transition-all flex items-center justify-center space-x-2"
                    >
                      {isRefunding ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Processing Stripe Refund...</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Issue Official Refund (${refundAmount})</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
