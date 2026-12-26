import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@techstore/ui";
import { ProductCard } from "../components/product-card";
import { api } from "../lib/api";
import { formatPrice } from "../lib/utils";

const FALLBACK_FEATURED = [
  {
    id: "f1a9a7a1-8d2a-4f51-bdf0-4b2a67e10001",
    title: "Apple iPhone 16 Pro Max",
    slug: "apple-iphone-16-pro-max",
    subtitle: "Grade 5 titanium chassis with A18 Pro and 5x telephoto camera",
    basePrice: 119900,
    rating: 4.9,
    reviewCount: 142,
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Smartphones", slug: "smartphones" },
    variants: [
      {
        id: "c2a9a7a1-8d2a-4f51-bdf0-4b2a67e10001",
        price: 119900,
        compareAtPrice: 129900,
        stock: 45,
        images: [
          "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    ],
  },
  {
    id: "f2a9a7a1-8d2a-4f51-bdf0-4b2a67e10002",
    title: 'Apple MacBook Pro 16" (M3 Max)',
    slug: "apple-macbook-pro-16-m3-max",
    subtitle: "16-core CPU, 40-core GPU, Liquid Retina XDR reference display",
    basePrice: 349900,
    rating: 5.0,
    reviewCount: 98,
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Laptops", slug: "laptops" },
    variants: [
      {
        id: "c2a9a7a1-8d2a-4f51-bdf0-4b2a67e10004",
        price: 349900,
        compareAtPrice: 369900,
        stock: 22,
        images: [
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    ],
  },
  {
    id: "f3a9a7a1-8d2a-4f51-bdf0-4b2a67e10003",
    title: "Sony WH-1000XM5 Wireless Headphones",
    slug: "sony-wh-1000xm5",
    subtitle: "Multi-microphone noise cancellation with 30-hour battery life",
    basePrice: 39900,
    rating: 4.8,
    reviewCount: 215,
    brand: { name: "Sony", slug: "sony" },
    category: { name: "Audio", slug: "audio" },
    variants: [
      {
        id: "c2a9a7a1-8d2a-4f51-bdf0-4b2a67e10006",
        price: 39900,
        compareAtPrice: 44900,
        stock: 60,
        images: [
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=1000&auto=format&fit=crop",
        ],
      },
    ],
  },
];

async function getFeaturedProducts() {
  try {
    const products = await api.products.featured(6);
    return products && products.length > 0 ? products : FALLBACK_FEATURED;
  } catch {
    return FALLBACK_FEATURED;
  }
}

async function getNewArrivals() {
  try {
    const products = await api.products.newArrivals(6);
    return products && products.length > 0 ? products : FALLBACK_FEATURED;
  } catch {
    return FALLBACK_FEATURED;
  }
}

export default async function HomePage() {
  const [featuredProducts, newArrivals] = await Promise.all([
    getFeaturedProducts(),
    getNewArrivals(),
  ]);

  const heroProduct =
    featuredProducts.find((p: any) => p.slug === "apple-iphone-16-pro-max") ||
    featuredProducts.find((p: any) => p.slug === "apple-watch-ultra-2") ||
    featuredProducts[0] ||
    FALLBACK_FEATURED[0];
  const heroImage =
    heroProduct?.variants?.[0]?.images?.[0] ||
    "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=1200&auto=format&fit=crop";

  const categories = [
    {
      index: "01",
      title: "Smartphones",
      subtitle: "Flagship optics, titanium frames, unlocked global 5G.",
      href: "/products?categorySlug=smartphones",
      image:
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=900&auto=format&fit=crop",
    },
    {
      index: "02",
      title: "Laptops & Workstations",
      subtitle: "Silent thermals, color-calibrated panels, all-day battery.",
      href: "/products?categorySlug=laptops",
      image:
        "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=900&auto=format&fit=crop",
    },
    {
      index: "03",
      title: "Reference Audio",
      subtitle: "Studio-tuned headphones and low-latency wireless gear.",
      href: "/products?categorySlug=audio",
      image:
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=900&auto=format&fit=crop",
    },
    {
      index: "04",
      title: "Desk & Wearables",
      subtitle: "Mechanical keyboards, high-wattage power, and field watches.",
      href: "/products?categorySlug=accessories",
      image:
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=900&auto=format&fit=crop",
    },
  ];

  const brands = [
    { name: "Apple", slug: "apple" },
    { name: "Samsung", slug: "samsung" },
    { name: "Sony", slug: "sony" },
    { name: "Nothing", slug: "nothing" },
    { name: "Dell", slug: "dell" },
    { name: "Keychron", slug: "keychron" },
    { name: "Anker", slug: "anker" },
    { name: "Google", slug: "google" },
  ];

  return (
    <main className="min-h-screen">
      {/* Editorial Split Hero */}
      <section className="border-b border-studio-border bg-studio-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Typography Column */}
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-studio-ink-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-studio-signal" />
                <span>Edition 2026 · Curated Personal Hardware</span>
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-[-0.03em] text-studio-ink leading-[1.04]">
                Tools built to stay on your desk.
              </h1>

              <p className="text-base sm:text-lg text-studio-ink-secondary max-w-xl leading-relaxed">
                Carefully vetted phones, workstations, reference audio, and tactile desk instruments. Transparent specifications, direct 2-year warranty, and insured express shipping.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/products">
                  <Button variant="default" size="lg" className="gap-2">
                    <span>Browse Catalog</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/compare">
                  <Button variant="outline" size="lg">
                    Compare Specs
                  </Button>
                </Link>
                <Link
                  href="/deals"
                  className="px-3 py-2 text-sm font-medium text-studio-signal hover:underline underline-offset-4"
                >
                  Current Offers →
                </Link>
              </div>

              {/* Grounded Spec Strip */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-studio-border max-w-lg">
                <div>
                  <div className="font-mono text-lg font-semibold text-studio-ink tabular-nums">
                    24h
                  </div>
                  <div className="text-xs text-studio-ink-muted mt-0.5">
                    Express dispatch
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-studio-ink tabular-nums">
                    30 days
                  </div>
                  <div className="text-xs text-studio-ink-muted mt-0.5">
                    Open-box returns
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-studio-ink tabular-nums">
                    2 years
                  </div>
                  <div className="text-xs text-studio-ink-muted mt-0.5">
                    Hardware warranty
                  </div>
                </div>
              </div>
            </div>

            {/* Right Framed Product Highlight */}
            <div className="lg:col-span-5">
              <Link
                href={`/products/${heroProduct.slug}`}
                className="group block rounded-lg border border-studio-border bg-white overflow-hidden hover:border-studio-border-strong transition-colors"
              >
                <div className="relative aspect-[4/4] sm:aspect-[5/4] lg:aspect-[4/4] w-full bg-studio-subtle overflow-hidden border-b border-studio-border">
                  <Image
                    src={heroImage}
                    alt={heroProduct.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-sm bg-white/95 border border-studio-border font-mono text-[10px] uppercase tracking-wider text-studio-ink">
                    Featured Release
                  </div>
                </div>

                <div className="p-5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
                      {heroProduct.brand?.name || "Featured"}
                    </div>
                    <div className="font-display text-lg font-semibold text-studio-ink truncate mt-0.5 group-hover:text-studio-signal transition-colors">
                      {heroProduct.title}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-mono text-base font-semibold text-studio-ink tabular-nums">
                      {formatPrice(heroProduct.basePrice)}
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs text-studio-ink-secondary mt-0.5">
                      <span>Inspect</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Directory Strip */}
      <section className="border-b border-studio-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
            Authorized Stockist
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {brands.map((b) => (
              <Link
                key={b.slug}
                href={`/products?brandSlug=${b.slug}`}
                className="text-xs font-medium text-studio-ink-secondary hover:text-studio-ink transition-colors"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Category Index */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-studio-border pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
                Departments
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-studio-ink tracking-tight mt-1">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1 transition-colors"
            >
              <span>Full Catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.title}
                href={cat.href}
                className="group rounded-lg bg-white border border-studio-border hover:border-studio-border-strong overflow-hidden transition-colors flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full bg-studio-subtle border-b border-studio-border overflow-hidden">
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-3 left-3 font-mono text-[10px] font-medium px-2 py-0.5 rounded-sm bg-white/90 border border-studio-border text-studio-ink">
                    {cat.index}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-studio-ink group-hover:text-studio-signal transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-studio-ink-secondary mt-1 leading-relaxed">
                      {cat.subtitle}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-medium text-studio-ink">
                    <span>Explore</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Hardware */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-studio-border pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
                Editor Picks
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-studio-ink tracking-tight mt-1">
                Featured Hardware
              </h2>
            </div>
            <Link
              href="/products?sort=rating_desc"
              className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1 transition-colors"
            >
              <span>Highest Rated</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-studio-border pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-studio-ink-muted">
                Just Stocked
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-studio-ink tracking-tight mt-1">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-xs font-medium text-studio-ink hover:text-studio-signal inline-flex items-center gap-1 transition-colors"
            >
              <span>View All New</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Store Standards */}
        <section className="border-t border-studio-border pt-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-3">
              <div className="font-mono text-xs text-studio-signal font-semibold">01</div>
              <h3 className="font-display text-lg font-semibold text-studio-ink">
                Standardized Spec Sheets
              </h3>
              <p className="text-sm text-studio-ink-secondary leading-relaxed">
                Every product listing is normalized to the same technical datasheet format so you can compare battery, display, and memory side by side without marketing fluff.
              </p>
            </div>

            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-3">
              <div className="font-mono text-xs text-studio-signal font-semibold">02</div>
              <h3 className="font-display text-lg font-semibold text-studio-ink">
                Direct 2-Year Coverage
              </h3>
              <p className="text-sm text-studio-ink-secondary leading-relaxed">
                All hardware ships sealed from authorized distribution with serial verification and straightforward warranty handling directly through our team.
              </p>
            </div>

            <div className="rounded-lg bg-white border border-studio-border p-6 space-y-3">
              <div className="font-mono text-xs text-studio-signal font-semibold">03</div>
              <h3 className="font-display text-lg font-semibold text-studio-ink">
                Insured Express Shipping
              </h3>
              <p className="text-sm text-studio-ink-secondary leading-relaxed">
                Orders over $100 ship free via tracked courier with full transit insurance, real-time shipment lookup, and 30-day open-box returns.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
