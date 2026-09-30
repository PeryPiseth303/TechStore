"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  ShieldCheck,
  Lock,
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

  // Auth form states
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
        // Merge guest cart if any
        const sessionId = getOrCreateSessionId();
        await api.cart.merge(sessionId).catch(() => null);
        await refreshCart();
        await checkAuth();
      }
    } catch (err: any) {
      setAuthError(err.message || "Invalid credentials. Please try again.");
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
      setAuthError(err.message || "Registration failed. Try a different email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // Ignored: Token removed locally regardless of network outcome
    }
    localStorage.removeItem("techstore_access_token");
    setCurrentUser(null);
    setOrders([]);
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
        <p className="text-sm text-neutral-400">Loading user session...</p>
      </div>
    );
  }

  // Not Logged In: Render Login / Register Form
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center text-white shadow-glow-sm">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white font-display">
            {authMode === "login" ? "Account Sign In" : "Create Customer Account"}
          </h1>
          <p className="text-xs text-neutral-400">
            Access past hardware purchases, monitor shipping, and manage addresses.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex rounded-xl bg-void-900 border border-white/10 p-1">
          <button
            onClick={() => {
              setAuthMode("login");
              setRequires2FA(false);
              setAuthError("");
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              authMode === "login"
                ? "bg-primary-500 text-white shadow-glow-sm"
                : "text-neutral-400 hover:text-white"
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
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              authMode === "register"
                ? "bg-primary-500 text-white shadow-glow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            Create Account
          </button>
        </div>

        {authError && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form
          onSubmit={authMode === "login" ? handleLogin : handleRegister}
          className="rounded-3xl bg-void-900 border border-white/10 p-6 space-y-4 shadow-xl"
        >
          {authMode === "register" && (
            <div className="space-y-1">
              <label className="text-xs text-neutral-400">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          {requires2FA && (
            <div className="space-y-1 p-3 rounded-xl bg-primary-950/40 border border-primary-500/30 animate-fade-in">
              <label className="text-xs text-primary-300 font-bold flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5" />
                Two-Factor TOTP Authenticator Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-void-850 border border-primary-500/40 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 font-mono tracking-widest text-center focus:outline-none focus:border-primary-400"
              />
            </div>
          )}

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
                <span>Processing...</span>
              </>
            ) : (
              <span>{authMode === "login" ? "Sign In" : "Register"}</span>
            )}
          </Button>

          <div className="text-center text-[11px] text-neutral-500">
            Protected by Argon2id cryptographic hashing and AES-256-GCM encryption.
          </div>
        </form>
      </div>
    );
  }

  // Logged In: User Profile & Order History
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center text-2xl font-bold text-white shadow-glow-sm">
            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white font-display">
              {currentUser.name || "Customer Account"}
            </h1>
            <p className="text-xs text-neutral-400 font-mono">{currentUser.email}</p>
            <div className="flex items-center space-x-2 pt-1">
              <span className="px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 text-[10px] font-mono font-bold">
                {currentUser.role}
              </span>
              {currentUser.twoFactorEnabled && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] flex items-center gap-1 font-semibold">
                  <ShieldCheck className="h-3 w-3" />
                  2FA Active
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          variant="glass"
          size="sm"
          onClick={handleLogout}
          className="flex items-center space-x-1.5 text-neutral-400 hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </div>

      {/* Orders List Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white font-display">
            Order History ({orders.length})
          </h2>
          <Link
            href="/orders/track"
            className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center"
          >
            Track by Reference # <Truck className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-void-900 border border-white/5 space-y-3">
            <Package className="h-10 w-10 mx-auto text-neutral-600" />
            <div className="text-base font-bold text-white">No orders placed yet</div>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              You haven&apos;t placed any orders with this account yet.
            </p>
            <Link href="/products">
              <Button variant="glow" size="sm">
                Shop Hardware
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-2xl bg-void-900 border border-white/10 p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/5 gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-bold text-white font-mono">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs text-neutral-500">
                      • {formatDate(ord.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        ord.status === "DELIVERED"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : ord.status === "PAID" || ord.status === "SHIPPED"
                          ? "bg-primary-500/20 text-primary-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {ord.status}
                    </span>
                    <span className="text-sm font-extrabold text-white font-mono">
                      {formatPrice(ord.total)}
                    </span>
                  </div>
                </div>

                {/* Items in order */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(ord.items || []).map((item: any) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-3 p-2.5 rounded-xl bg-void-850 border border-white/5"
                    >
                      <div className="text-xs">
                        <div className="font-semibold text-white truncate max-w-[200px]">
                          {item.productTitle}
                        </div>
                        <div className="text-[10px] text-neutral-400">
                          {item.variantName} (Qty: {item.quantity})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-2">
                  <Link
                    href={`/orders/track?orderNumber=${encodeURIComponent(ord.orderNumber)}`}
                    className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center"
                  >
                    Track Dispatch Progress <Truck className="ml-1.5 h-3.5 w-3.5" />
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
