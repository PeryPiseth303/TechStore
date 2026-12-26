"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useCart } from "../lib/cart-context";
import { useCompare } from "../lib/compare-context";
import { SearchModal } from "./search-modal";

export function Header() {
  const pathname = usePathname();
  const { cart, openDrawer } = useCart();
  const { count: compareCount } = useCompare();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const itemCount = cart?.itemCount || 0;

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const navLinks = [
    { label: "Catalog", href: "/products" },
    { label: "Deals", href: "/deals", isSale: true },
    { label: "Compare", href: "/compare", badge: compareCount > 0 ? compareCount : null },
    { label: "Track Order", href: "/orders/track" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-studio-border bg-studio-canvas/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Wordmark + Primary Nav */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="h-2.5 w-2.5 rounded-full bg-studio-signal transition-transform duration-200 group-hover:scale-110" />
              <span className="font-display text-lg font-bold tracking-[0.06em] text-studio-ink">
                TECHSTORE
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href + "/"));

                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`relative px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1.5 ${
                      isActive
                        ? "text-studio-ink font-semibold bg-studio-subtle"
                        : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle/60"
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.isSale && (
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-studio-signal">
                        •
                      </span>
                    )}
                    {link.badge && (
                      <span className="px-1.5 py-0.2 rounded bg-studio-ink text-studio-canvas text-[10px] font-mono tabular-nums">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2.5 h-9 px-3 rounded-md bg-white hover:bg-studio-subtle/70 border border-studio-border text-studio-ink-secondary hover:text-studio-ink text-xs transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-studio-ink-muted" />
              <span className="hidden sm:inline">Search catalog</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-studio-canvas border border-studio-border rounded text-studio-ink-muted">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/account"
              className="h-9 w-9 flex items-center justify-center rounded-md text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle transition-colors"
              title="Account"
              aria-label="Account"
            >
              <User className="h-4 w-4" />
            </Link>

            <button
              onClick={openDrawer}
              className="relative h-9 px-2.5 flex items-center gap-1.5 rounded-md bg-white hover:bg-studio-subtle border border-studio-border text-studio-ink transition-colors"
              title="Shopping Bag"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="font-mono text-xs font-medium tabular-nums">
                {itemCount}
              </span>
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden h-9 w-9 flex items-center justify-center rounded-md text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-studio-border bg-white px-4 py-3 space-y-1 animate-fade-in">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href + "/"));

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? "text-studio-ink bg-studio-subtle font-semibold"
                      : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle/60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{link.label}</span>
                    {link.isSale && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-studio-signal font-semibold">
                        Offers
                      </span>
                    )}
                  </div>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 rounded bg-studio-ink text-studio-canvas text-xs font-mono">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
