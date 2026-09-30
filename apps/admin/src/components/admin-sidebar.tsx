"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  MessageSquare,
  Tag,
  ShieldAlert,
  LogOut,
  Zap,
} from "lucide-react";
import { useAdminAuth } from "../lib/auth-context";

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout, hasRole } = useAdminAuth();

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Products & Stock", href: "/products", icon: Package },
    { label: "Orders & Fulfillment", href: "/orders", icon: ShoppingCart },
    { label: "Review Moderation", href: "/reviews", icon: MessageSquare },
    { label: "Coupons & Discounts", href: "/coupons", icon: Tag },
  ];

  return (
    <aside className="w-64 bg-void-900 border-r border-white/10 flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-white/10 space-x-3">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center text-white shadow-glow-sm">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-white font-display flex items-center gap-1.5">
              TECHSTORE
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-accent-violet/20 text-accent-violet font-mono font-bold">
                OPS
              </span>
            </div>
            <div className="text-[10px] text-neutral-400">High Security Admin</div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-primary-500 text-white shadow-glow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Super Admin Audit Trail Link */}
          {hasRole(["SUPER_ADMIN"]) && (
            <Link
              href="/audit-log"
              className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                pathname.startsWith("/audit-log")
                  ? "bg-primary-500 text-white shadow-glow-sm"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <ShieldAlert className="h-4 w-4 text-accent-cyan flex-shrink-0" />
              <span>Immutable Audit Log</span>
            </Link>
          )}
        </nav>
      </div>

      {/* User Footer */}
      {user && (
        <div className="p-4 border-t border-white/10 bg-void-850 space-y-3">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-primary-950/60 border border-primary-500/30 flex items-center justify-center text-xs font-bold text-primary-400">
              {user.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">
                {user.name || "Operator"}
              </div>
              <div className="text-[10px] text-primary-400 font-mono font-bold truncate">
                {user.role}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 py-2 rounded-lg bg-void-800 text-neutral-400 hover:text-rose-400 hover:bg-rose-950/30 text-xs transition-colors border border-white/5"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Terminate Session</span>
          </button>
        </div>
      )}
    </aside>
  );
}
