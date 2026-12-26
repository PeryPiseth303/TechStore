"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  ShieldCheck,
  LogOut,
  Truck,
  AlertCircle,
  Loader2,
  Key,
} from "lucide-react";
import { api } from "../../lib/api";
import { formatPrice, formatDate, getOrCreateSessionId } from "../../lib/utils";
import { useCart } from "../../lib/cart-context";
import { Button } from "@techstore/ui";

export default function AccountPage() {
  const { refreshCart } = useCart();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    try {
      const user = await api.auth.me();
      setCurrentUser(user);
      if (user) {
        const orderData = await api.orders.mine();
        setOrders(orderData.orders || []);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);

    try {
      const res = await api.auth.login({
        email,
        password,
        twoFactorCode: twoFactorCode.trim() || undefined,
      });

      if (res.requires2FA) {
        setRequires2FA(true);
        setIsSubmitting(false);
        return;
      }

      if (res.accessToken) {
        localStorage.setItem("techstore_access_token", res.accessToken);
        const sessionId = getOrCreateSessionId();
        await api.cart.merge(sessionId).catch(() => null);
        await refreshCart();
        await checkAuth();
      }
    } catch (err: any) {
      setAuthError(err.message || "Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsSubmitting(true);

    try {
      const res = await api.auth.register({
        name,
        email,
        password,
      });

      if (res.accessToken) {
        localStorage.setItem("techstore_access_token", res.accessToken);
        const sessionId = getOrCreateSessionId();
        await api.cart.merge(sessionId).catch(() => null);
        await refreshCart();
        await checkAuth();
      }
    } catch (err: any) {
      setAuthError(err.message || "Could not create account. Try another email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignored
    }
    localStorage.removeItem("techstore_access_token");
    setCurrentUser(null);
    setOrders([]);
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center space-y-3">
        <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
        <p className="text-xs text-studio-ink-muted">Loading account...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Customer Account
          </div>
          <h1 className="font-display text-3xl font-bold text-studio-ink tracking-tight">
            {authMode === "login" ? "Sign in" : "Create account"}
          </h1>
          <p className="text-sm text-studio-ink-secondary">
            View order history, track active shipments, and manage warranty records.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 rounded-md bg-studio-subtle border border-studio-border p-1">
          <button
            onClick={() => {
              setAuthMode("login");
              setRequires2FA(false);
              setAuthError("");
            }}
            className={`py-1.5 rounded text-xs font-medium transition-colors ${
              authMode === "login"
                ? "bg-white text-studio-ink shadow-studio-xs"
                : "text-studio-ink-secondary hover:text-studio-ink"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setAuthMode("register");
              setRequires2FA(false);
              setAuthError("");
            }}
            className={`py-1.5 rounded text-xs font-medium transition-colors ${
              authMode === "register"
                ? "bg-white text-studio-ink shadow-studio-xs"
                : "text-studio-ink-secondary hover:text-studio-ink"
            }`}
          >
            Create Account
          </button>
        </div>

        {authError && (
          <div className="p-3 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form
          onSubmit={authMode === "login" ? handleLogin : handleRegister}
          className="rounded-lg bg-white border border-studio-border p-6 space-y-4"
        >
          {authMode === "register" && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>

          {requires2FA && (
            <div className="space-y-1.5 p-3.5 rounded-md bg-studio-canvas border border-studio-border-strong animate-fade-in">
              <label className="text-xs text-studio-ink font-semibold flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5" />
                Authenticator Code (2FA)
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-white border border-studio-border-strong rounded-md px-3.5 py-2 text-sm text-studio-ink placeholder-studio-ink-muted font-mono tracking-widest text-center focus:outline-none focus:border-studio-ink"
              />
            </div>
          )}

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Please wait...</span>
              </span>
            ) : (
              <span>{authMode === "login" ? "Sign In" : "Create Account"}</span>
            )}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header */}
      <div className="rounded-lg bg-white border border-studio-border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-md bg-studio-ink text-studio-canvas flex items-center justify-center font-display text-xl font-bold">
            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="space-y-0.5">
            <h1 className="font-display text-2xl font-bold text-studio-ink">
              {currentUser.name || "Customer Account"}
            </h1>
            <p className="font-mono text-xs text-studio-ink-muted">{currentUser.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <span className="px-2 py-0.5 rounded-sm bg-studio-subtle border border-studio-border text-studio-ink text-[10px] font-mono font-medium">
                {currentUser.role}
              </span>
              {currentUser.twoFactorEnabled && (
                <span className="px-2 py-0.5 rounded-sm bg-[#ebf5ef] border border-[#c3e3d1] text-[#1b6b46] text-[10px] inline-flex items-center gap-1 font-medium">
                  <ShieldCheck className="h-3 w-3" />
                  2FA Active
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-studio-ink-secondary hover:text-[#b93226]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>

      {/* Order History */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-studio-border pb-3">
          <h2 className="font-display text-xl font-bold text-studio-ink">
            Order History ({orders.length})
          </h2>
          <Link
            href="/orders/track"
            className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Track by Reference #</span>
            <Truck className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="py-16 text-center rounded-lg bg-white border border-studio-border space-y-3">
            <Package className="h-8 w-8 mx-auto text-studio-ink-muted" />
            <div className="font-display text-base font-semibold text-studio-ink">
              No orders yet
            </div>
            <p className="text-xs text-studio-ink-secondary max-w-sm mx-auto">
              When you place an order, receipts and live tracking details will appear here.
            </p>
            <Link href="/products">
              <Button variant="default" size="sm">
                Browse Catalog
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-lg bg-white border border-studio-border p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-studio-border gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-studio-ink">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs text-studio-ink-muted">
                      · {formatDate(ord.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase border ${
                        ord.status === "DELIVERED"
                          ? "bg-[#ebf5ef] text-[#1b6b46] border-[#c3e3d1]"
                          : ord.status === "PAID" || ord.status === "SHIPPED"
                          ? "bg-[#edf3fa] text-[#26538d] border-[#c8d9ee]"
                          : "bg-[#fbf3e7] text-[#9a5b13] border-[#edd4b0]"
                      }`}
                    >
                      {ord.status}
                    </span>
                    <span className="font-mono text-sm font-semibold text-studio-ink tabular-nums">
                      {formatPrice(ord.total)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(ord.items || []).map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-md bg-studio-canvas border border-studio-border"
                    >
                      <div className="text-xs">
                        <div className="font-semibold text-studio-ink truncate max-w-[220px]">
                          {item.productTitle}
                        </div>
                        <div className="text-[11px] text-studio-ink-muted">
                          {item.variantName} · Qty {item.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <Link
                    href={`/orders/track?orderNumber=${encodeURIComponent(ord.orderNumber)}`}
                    className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Track Shipment</span>
                    <Truck className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
