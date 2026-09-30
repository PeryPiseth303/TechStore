import React from "react";
import Link from "next/link";
import { Zap, ShieldCheck, Lock, Truck, RefreshCw } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-void-950 text-neutral-400 text-sm">
      {/* Trust Badges Bar */}
      <div className="border-b border-white/5 bg-void-900/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-void-800 border border-white/5 flex items-center justify-center text-primary-400 flex-shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Free Express Shipping</div>
              <div className="text-[11px] text-neutral-500">On all orders over $100</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-void-800 border border-white/5 flex items-center justify-center text-accent-violet flex-shrink-0">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">30-Day Hassle-Free Returns</div>
              <div className="text-[11px] text-neutral-500">Instant label generation</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-void-800 border border-white/5 flex items-center justify-center text-accent-cyan flex-shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">ASVS Level 2 Hardened</div>
              <div className="text-[11px] text-neutral-500">Defense-in-depth security</div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-void-800 border border-white/5 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Stripe Encrypted Payments</div>
              <div className="text-[11px] text-neutral-500">Card data never touches server</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 space-y-4">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white font-display">
              TECH<span className="text-primary-400">STORE</span>
            </span>
          </Link>
          <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
            Curated flagship technology engineered for maximum speed, security, and precision. Built on Turborepo, Next.js 14, and NestJS.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Products
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/products?category=smartphones" className="hover:text-white transition-colors">
                Flagship Phones
              </Link>
            </li>
            <li>
              <Link href="/products?category=laptops" className="hover:text-white transition-colors">
                Laptops & Workstations
              </Link>
            </li>
            <li>
              <Link href="/products?category=audio" className="hover:text-white transition-colors">
                Hi-Fi Audio & Headphones
              </Link>
            </li>
            <li>
              <Link href="/products?category=wearables" className="hover:text-white transition-colors">
                Smartwatches & Health
              </Link>
            </li>
            <li>
              <Link href="/products?category=accessories" className="hover:text-white transition-colors">
                Accessories & Docks
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Customer Care
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/orders/track" className="hover:text-white transition-colors">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/compare" className="hover:text-white transition-colors">
                Compare Hardware
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-white transition-colors">
                Account & Orders
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-white transition-colors">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Security & Trust
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <span className="text-emerald-400 font-medium">STRIDE Threat Modeled</span>
            </li>
            <li>
              <span className="text-neutral-400">OWASP ASVS Level 2</span>
            </li>
            <li>
              <span className="text-neutral-400">Argon2id Hash Protected</span>
            </li>
            <li>
              <span className="text-neutral-400">TOTP Mandatory 2FA</span>
            </li>
            <li>
              <span className="text-neutral-400">Cloudflare Turnstile Verified</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} TechStore Inc. All rights reserved.</p>
          <div className="flex space-x-6">
            <Link href="/" className="hover:text-neutral-400">Privacy Policy</Link>
            <Link href="/" className="hover:text-neutral-400">Terms of Service</Link>
            <Link href="/" className="hover:text-neutral-400">Security Disclosure</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
