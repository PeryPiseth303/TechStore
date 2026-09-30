import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Lock,
  Headphones,
  Laptop,
  Smartphone,
  Watch,
} from "lucide-react";
import {
  Button,
  Badge,
  BentoGrid,
  BentoCard,
  GlowCard,
} from "@techstore/ui";
import { ProductCard } from "../components/product-card";
import { api } from "../lib/api";

// Fallback seed products for SSR / static build resilience
const FALLBACK_FEATURED = [
  {
    id: "f1a9a7a1-8d2a-4f51-bdf0-4b2a67e10001",
    title: "Titanium Phone 16 Pro",
    slug: "titanium-phone-16-pro",
    subtitle: "Forged in Grade 5 Titanium with 3nm Neural Engine",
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
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
        ],
      },
    ],
  },
  {
    id: "f2a9a7a1-8d2a-4f51-bdf0-4b2a67e10002",
    title: "Silicon Pro Workstation 16",
    slug: "silicon-pro-workstation-16",
    subtitle: "16-core CPU, 40-core GPU, up to 128GB unified memory",
    basePrice: 249900,
    rating: 5.0,
    reviewCount: 98,
    brand: { name: "Apple", slug: "apple" },
    category: { name: "Laptops", slug: "laptops" },
    variants: [
      {
        id: "c2a9a7a1-8d2a-4f51-bdf0-4b2a67e10004",
        price: 249900,
        compareAtPrice: 269900,
        stock: 22,
        images: [
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop",
        ],
      },
    ],
  },
  {
    id: "f3a9a7a1-8d2a-4f51-bdf0-4b2a67e10003",
    title: "Acoustic Silence Max ANC",
    slug: "acoustic-silence-max-anc",
    subtitle: "Custom 40mm carbon drivers with lossless spatial audio",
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
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop",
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

  const brands = [
    { name: "Apple", slug: "apple" },
    { name: "Samsung", slug: "samsung" },
    { name: "Google", slug: "google" },
    { name: "Sony", slug: "sony" },
    { name: "Nothing", slug: "nothing" },
    { name: "Dell", slug: "dell" },
    { name: "Razer", slug: "razer" },
    { name: "Bose", slug: "bose" },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-24">
      {/* Background ambient radial lighting */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[1000px] h-[600px] bg-primary-600/10 blur-[160px] rounded-full -z-10" />
      <div className="pointer-events-none absolute right-0 top-1/3 w-[600px] h-[500px] bg-accent-violet/10 blur-[140px] rounded-full -z-10" />
      <div className="pointer-events-none absolute left-0 bottom-1/4 w-[600px] h-[500px] bg-accent-cyan/10 blur-[140px] rounded-full -z-10" />

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto text-center space-y-8 pt-6 sm:pt-12">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-void-900 border border-white/10 shadow-glow-sm animate-fade-in">
          <Sparkles className="h-3.5 w-3.5 text-primary-400" />
          <span className="text-xs font-semibold text-neutral-300">
            Next-Generation Flagship Hardware
          </span>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 font-bold">
            2026 Collection
          </span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white font-display leading-[1.1]">
          Hardware for the{" "}
          <span className="bg-gradient-to-r from-primary-400 via-accent-violet to-accent-cyan bg-clip-text text-transparent">
            Uncompromising.
          </span>
        </h1>

        <p className="text-neutral-400 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed">
          Curated smartphones, creator laptops, and lossless audio engineered with precision aerospace-grade materials, zero-trust security, and instant global shipping.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/products">
            <Button variant="glow" size="lg" className="group">
              Explore Full Catalog
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link href="/compare">
            <Button variant="glass" size="lg">
              Compare Hardware Specs
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Categories Bento Grid */}
      <section className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
              Curated Hardware Categories
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Select your category to browse tailored benchmarks and configurations.
            </p>
          </div>
          <Link href="/products" className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center">
            View All Categories <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </div>

        <BentoGrid>
          <BentoCard
            span="col-span-1 md:col-span-2"
            title="Flagship Smartphones"
            description="Grade 5 titanium enclosures, periscope telephoto optics, and sub-second neural inference."
            icon={<Smartphone className="h-6 w-6" />}
            header={
              <div className="h-48 w-full rounded-xl bg-gradient-to-br from-void-850 to-primary-950/40 p-6 flex flex-col justify-end border border-white/5 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">Titanium Phone 16 Pro</div>
                  <div className="text-primary-400 text-xs font-mono mt-1">Starting from $1,199.00</div>
                </div>
              </div>
            }
          >
            <div className="flex gap-2">
              <Badge variant="neon">120Hz ProMotion</Badge>
              <Badge variant="violet">3nm Silicon</Badge>
            </div>
          </BentoCard>

          <BentoCard
            span="col-span-1"
            title="Pro Creator Laptops"
            description="Up to 128GB unified memory and liquid retina XDR panels."
            icon={<Laptop className="h-6 w-6" />}
            header={
              <div className="h-48 w-full rounded-xl bg-gradient-to-br from-void-850 to-accent-violet/20 p-6 flex flex-col justify-end border border-white/5">
                <div className="text-xl font-bold text-white">Workstation 16</div>
                <div className="text-accent-violet text-xs font-mono mt-1">Up to 40-core GPU</div>
              </div>
            }
          />

          <BentoCard
            span="col-span-1"
            title="Lossless Hi-Fi Audio"
            description="Active noise suppression with 48kHz / 24-bit audio reproduction."
            icon={<Headphones className="h-6 w-6" />}
            header={
              <div className="h-48 w-full rounded-xl bg-gradient-to-br from-void-850 to-accent-cyan/20 p-6 flex flex-col justify-end border border-white/5">
                <div className="text-xl font-bold text-white">Silence Max ANC</div>
                <div className="text-accent-cyan text-xs font-mono mt-1">Custom Carbon Drivers</div>
              </div>
            }
          />

          <BentoCard
            span="col-span-1 md:col-span-2"
            title="Wearables & Biometrics"
            description="Dual-frequency GPS, ECG tracking, and titanium sapphire builds."
            icon={<Watch className="h-6 w-6" />}
            header={
              <div className="h-48 w-full rounded-xl bg-gradient-to-br from-void-850 to-emerald-950/30 p-6 flex flex-col justify-end border border-white/5">
                <div className="text-2xl font-bold text-white">Apex Ultra 2 Watch</div>
                <div className="text-emerald-400 text-xs font-mono mt-1">100m Water Resistance</div>
              </div>
            }
          />
        </BentoGrid>
      </section>

      {/* Featured Hardware Showcase */}
      <section className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
              Featured Flagship Hardware
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Top-rated hardware benchmarked by our engineering team.
            </p>
          </div>
          <Link href="/products?sort=rating_desc" className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center">
            View All Top Rated <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
              Latest Additions & Releases
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Freshly released flagship smartphones, creator laptops, and pro audio gear.
            </p>
          </div>
          <Link href="/products?sort=newest" className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center">
            View All New Arrivals <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Brand Partners Carousel Ribbon */}
      <section className="max-w-7xl mx-auto space-y-4">
        <div className="text-center text-xs font-semibold text-neutral-500 uppercase tracking-widest">
          Authorized Retailer For World-Leading Brands
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 py-4">
          {brands.map((b) => (
            <Link
              key={b.slug}
              href={`/products?brandSlug=${b.slug}`}
              className="px-5 py-2.5 rounded-xl bg-void-900 border border-white/5 hover:border-primary-500/40 text-neutral-400 hover:text-white text-xs sm:text-sm font-semibold transition-all hover:shadow-glow-sm"
            >
              {b.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Architecture & Engineering Callout */}
      <section className="max-w-7xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="violet" className="text-xs">
            ASVS Level 2 Hardened Stack
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            Speed Meets Defense-in-Depth
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Engineered from ground up with enterprise security, sub-50ms server responses, and zero card exposure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlowCard glowColor="rgba(99, 102, 241, 0.25)">
            <div className="space-y-3">
              <Cpu className="h-8 w-8 text-primary-400" />
              <h3 className="text-lg font-bold text-white">Sub-50ms Kernel</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Powered by NestJS on Fastify with Redis distributed caching and Meilisearch typo-tolerant indexing.
              </p>
            </div>
          </GlowCard>

          <GlowCard glowColor="rgba(139, 92, 246, 0.25)">
            <div className="space-y-3">
              <ShieldCheck className="h-8 w-8 text-accent-violet" />
              <h3 className="text-lg font-bold text-white">Cryptographic Security</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                Argon2id password hashing, rotating JWT refresh cookies, and mandatory TOTP hardware 2FA.
              </p>
            </div>
          </GlowCard>

          <GlowCard glowColor="rgba(6, 182, 212, 0.25)">
            <div className="space-y-3">
              <Lock className="h-8 w-8 text-accent-cyan" />
              <h3 className="text-lg font-bold text-white">Stripe Zero Touch</h3>
              <p className="text-neutral-400 text-xs leading-relaxed">
                PCI-DSS Level 1 compliant checkout. Card data never touches our application servers.
              </p>
            </div>
          </GlowCard>
        </div>
      </section>
    </main>
  );
}
