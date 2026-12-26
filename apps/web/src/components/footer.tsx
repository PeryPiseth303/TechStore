import React from "react";
import Link from "next/link";
import { Truck, RefreshCw, ShieldCheck, Lock } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-studio-border bg-white text-studio-ink-secondary text-sm mt-20">
      {/* Service Commitments */}
      <div className="border-b border-studio-border bg-studio-canvas/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-studio-ink">Free Express Delivery</div>
              <div className="text-xs text-studio-ink-muted mt-0.5">Insured shipping on orders $100+</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <RefreshCw className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-studio-ink">30-Day Returns</div>
              <div className="text-xs text-studio-ink-muted mt-0.5">Prepaid return labels, zero restocking fee</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-studio-ink">2-Year Warranty</div>
              <div className="text-xs text-studio-ink-muted mt-0.5">Authorized retailer coverage on all devices</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Lock className="h-4 w-4 text-studio-ink mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-studio-ink">Encrypted Checkout</div>
              <div className="text-xs text-studio-ink-muted mt-0.5">Direct card processing via Stripe</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2 space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-studio-signal" />
            <span className="font-display text-base font-bold tracking-[0.06em] text-studio-ink">
              TECHSTORE
            </span>
          </Link>
          <p className="text-xs text-studio-ink-secondary leading-relaxed max-w-xs">
            Independent retailer of smartphones, laptops, reference audio, and everyday desk instruments. Stocked, tested, and dispatched directly from San Francisco.
          </p>
          <p className="font-mono text-[11px] text-studio-ink-muted">
            Support hours · Mon–Fri, 08:00–18:00 PT
          </p>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-studio-ink mb-4">
            Catalog
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link href="/products?categorySlug=smartphones" className="hover:text-studio-ink transition-colors">
                Smartphones
              </Link>
            </li>
            <li>
              <Link href="/products?categorySlug=laptops" className="hover:text-studio-ink transition-colors">
                Laptops
              </Link>
            </li>
            <li>
              <Link href="/products?categorySlug=audio" className="hover:text-studio-ink transition-colors">
                Audio &amp; Headphones
              </Link>
            </li>
            <li>
              <Link href="/products?categorySlug=wearables" className="hover:text-studio-ink transition-colors">
                Wearables
              </Link>
            </li>
            <li>
              <Link href="/products?categorySlug=accessories" className="hover:text-studio-ink transition-colors">
                Desk Accessories
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-studio-ink mb-4">
            Orders &amp; Tools
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link href="/deals" className="hover:text-studio-ink transition-colors">
                Current Offers
              </Link>
            </li>
            <li>
              <Link href="/compare" className="hover:text-studio-ink transition-colors">
                Spec Comparison
              </Link>
            </li>
            <li>
              <Link href="/orders/track" className="hover:text-studio-ink transition-colors">
                Track Shipment
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-studio-ink transition-colors">
                Customer Account
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-studio-ink transition-colors">
                Shopping Bag
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-studio-ink mb-4">
            Store Policies
          </h4>
          <ul className="space-y-2.5 text-xs text-studio-ink-secondary">
            <li>Authorized Manufacturer Warranty</li>
            <li>30-Day Open-Box Returns</li>
            <li>Serialized Inventory Verification</li>
            <li>Carbon-Neutral Courier Dispatch</li>
          </ul>
        </div>
      </div>

      {/* Bottom Colophon */}
      <div className="border-t border-studio-border py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-studio-ink-muted">
          <p>© {new Date().getFullYear()} TechStore Retail Co. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-studio-ink transition-colors">Privacy</Link>
            <Link href="/" className="hover:text-studio-ink transition-colors">Terms</Link>
            <Link href="/orders/track" className="hover:text-studio-ink transition-colors">Shipping</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
