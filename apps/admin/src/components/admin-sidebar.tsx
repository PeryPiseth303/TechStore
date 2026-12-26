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
} from "lucide-react";
import { useAdminAuth } from "../lib/auth-context";

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout, hasRole } = useAdminAuth();

  const navItems = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    { label: "Products & Stock", href: "/products", icon: Package },
    { label: "Orders", href: "/orders", icon: ShoppingCart },
    { label: "Reviews", href: "/reviews", icon: MessageSquare },
    { label: "Promotions", href: "/coupons", icon: Tag },
  ];

  return (
    <aside className="w-60 bg-white border-r border-studio-border flex flex-col justify-between h-screen sticky top-0 flex-shrink-0">
      <div>
        {/* Brand */}
        <div className="h-16 flex items-center px-5 border-b border-studio-border">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-studio-signal" />
            <div>
              <div className="font-display text-sm font-bold tracking-[0.06em] text-studio-ink flex items-center gap-2">
                <span>TECHSTORE</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-studio-subtle border border-studio-border text-studio-ink-secondary font-medium tracking-normal">
                  OPS
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          <div className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-studio-ink text-studio-canvas"
                    : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {hasRole(["SUPER_ADMIN"]) && (
            <>
              <div className="pt-3 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
                Security
              </div>
              <Link
                href="/audit-log"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                  pathname.startsWith("/audit-log")
                    ? "bg-studio-ink text-studio-canvas"
                    : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
                }`}
              >
                <ShieldAlert className="h-4 w-4 flex-shrink-0" />
                <span>Audit Log</span>
              </Link>
            </>
          )}
        </nav>
      </div>

      {/* Operator Footer */}
      {user && (
        <div className="p-3.5 border-t border-studio-border bg-studio-canvas/60 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-studio-ink text-studio-canvas flex items-center justify-center font-mono text-xs font-semibold flex-shrink-0">
              {user.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-studio-ink truncate">
                {user.name || "Operator"}
              </div>
              <div className="font-mono text-[10px] text-studio-ink-muted truncate">
                {user.role}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-white text-studio-ink-secondary hover:text-[#b93226] hover:border-[#f0c6c1] text-xs transition-colors border border-studio-border"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
