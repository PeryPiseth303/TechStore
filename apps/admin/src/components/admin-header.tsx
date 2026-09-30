"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useAdminAuth } from "../lib/auth-context";

export function AdminHeader() {
  const pathname = usePathname();
  const { user } = useAdminAuth();

  const getPageTitle = () => {
    if (pathname === "/") return "Executive Overview";
    if (pathname.startsWith("/products/new")) return "Add New Hardware";
    if (pathname.startsWith("/products")) return "Product Inventory";
    if (pathname.startsWith("/orders")) return "Orders & Fulfillment";
    if (pathname.startsWith("/reviews")) return "Review Moderation Queue";
    if (pathname.startsWith("/coupons")) return "Promotions & Discounts";
    if (pathname.startsWith("/audit-log")) return "Immutable Security Audit Trail";
    return "Operations Portal";
  };

  return (
    <header className="h-16 border-b border-white/10 bg-void-950/80 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-base font-bold text-white font-display">
          {getPageTitle()}
        </h1>
        <div className="text-[11px] text-neutral-400">
          Environment: Production • Isolated Subdomain
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Security Status Indicator */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-void-900 border border-emerald-500/20 text-emerald-400 text-xs">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>TOTP 2FA Verified</span>
        </div>

        {/* User Pill */}
        {user && (
          <div className="flex items-center space-x-2 text-xs text-neutral-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono">{user.email}</span>
          </div>
        )}
      </div>
    </header>
  );
}
