"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Zap,
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  Flame,
} from "lucide-react";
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

  const navLinks = [
    { label: "Catalog", href: "/products" },
    { label: "Deals", href: "/deals", isHot: true },
    { label: "Compare", href: "/compare", badge: compareCount > 0 ? compareCount : null },
    { label: "Track Order", href: "/orders/track" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-white/10 bg-void-950/80 backdrop-blur-xl transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-500 via-accent-violet to-accent-cyan flex items-center justify-center shadow-glow-sm transition-transform group-hover:scale-105">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-display">
                TECH<span className="text-primary-400">STORE</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href + "/"));

                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`relative px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1.5 ${
                      isActive
                        ? "text-white bg-white/10 shadow-sm border border-white/10 font-semibold"
                        : "text-neutral-400 hover:text-white hover:bg-white/5 active:bg-white/10"
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.isHot && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold font-mono tracking-wider flex items-center gap-0.5 animate-pulse">
                        <Flame className="h-3 w-3 text-rose-400" />
                        <span>SALE</span>
                      </span>
                    )}
                    {link.badge && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-primary-500/20 text-primary-300 text-[10px] font-mono">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Search Trigger Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 border border-white/10 text-neutral-400 hover:text-white text-xs transition-colors"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search tech...</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-void-950 border border-white/10 rounded text-neutral-400">
                ⌘K
              </kbd>
            </button>

            {/* Account Link */}
            <Link
              href="/account"
              className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
              title="Account"
            >
              <User className="h-5 w-5" />
            </Link>

            {/* Cart Trigger Button */}
            <button
              onClick={openDrawer}
              className="relative p-2 rounded-xl bg-void-850 hover:bg-void-800 border border-white/10 text-neutral-300 hover:text-white transition-colors"
              title="Shopping Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center shadow-glow-sm font-mono animate-scale-in">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-void-900 px-4 py-4 space-y-2 animate-fade-in">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href + "/"));

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "text-white bg-white/10 font-semibold"
                      : "text-neutral-300 hover:text-white hover:bg-white/5 active:bg-white/10"
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span>{link.label}</span>
                    {link.isHot && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold font-mono flex items-center gap-0.5">
                        <Flame className="h-3 w-3 text-rose-400" />
                        <span>SALE</span>
                      </span>
                    )}
                  </div>
                  {link.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 text-xs font-mono">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
