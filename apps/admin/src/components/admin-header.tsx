"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useAdminAuth } from "../lib/auth-context";

export function AdminHeader() {
  const pathname = usePathname();
  const { user } = useAdminAuth();

  const getPageTitle = () => {
    if (pathname === "/") return "Overview";
    if (pathname.startsWith("/products/new")) return "Add Product";
    if (pathname.startsWith("/products")) return "Product Inventory";
    if (pathname.startsWith("/orders")) return "Orders & Fulfillment";
    if (pathname.startsWith("/reviews")) return "Review Moderation";
    if (pathname.startsWith("/coupons")) return "Promotions & Coupons";
    if (pathname.startsWith("/audit-log")) return "Audit Trail";
    return "Operations";
  };

  return (
    <header className="h-16 border-b border-studio-border bg-white/95 backdrop-blur-sm px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="font-display text-base font-semibold text-studio-ink">
          {getPageTitle()}
        </h1>
        <div className="font-mono text-[10px] text-studio-ink-muted uppercase tracking-wider">
          Operations Console · Storefront Live
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#ebf5ef] border border-[#c3e3d1] text-[#1b6b46] text-[11px] font-medium">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>2FA Session</span>
        </div>

        {user && (
          <div className="flex items-center gap-2 text-xs text-studio-ink-secondary">
            <span className="h-2 w-2 rounded-full bg-[#1b6b46]" />
            <span className="font-mono">{user.email}</span>
          </div>
        )}
      </div>
    </header>
  );
}
