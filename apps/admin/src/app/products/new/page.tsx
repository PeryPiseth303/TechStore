"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import { adminApi } from "../../../lib/admin-api";
import { Button } from "@techstore/ui";

export default function NewProductPage() {
  const router = useRouter();
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Product Fields
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePriceUsd, setBasePriceUsd] = useState("999");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [tagsInput, setTagsInput] = useState("flagship, tech, hardware");

  // Dynamic Variants
  const [variants, setVariants] = useState<any[]>([
    {
      sku: "SKU-001",
      name: "Space Black / 16GB / 512GB",
      priceUsd: "999",
      compareAtPriceUsd: "1099",
      stock: 25,
      color: "Space Black",
      storage: "512GB",
      ram: "16GB",
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
      ],
      isDefault: true,
    },
  ]);

  // Dynamic Specifications
  const [specs, setSpecs] = useState<any[]>([
    { group: "Performance", name: "Processor", value: "3nm Neural Silicon" },
    { group: "Display", name: "Screen Size", value: "6.7-inch 120Hz OLED" },
    { group: "Battery", name: "Capacity", value: "4800 mAh with 65W Fast Charge" },
  ]);

  useEffect(() => {
    const fetchTaxonomy = async () => {
      try {
        const [b, c] = await Promise.all([
          adminApi.products.brands(),
          adminApi.products.categories(),
        ]);
        setBrands(b || []);
        setCategories(c || []);
        if (b && b.length > 0) setBrandId(b[0].id);
        if (c && c.length > 0) setCategoryId(c[0].id);
      } catch (e) {
        console.error("Failed to load brands/categories", e);
      }
    };
    fetchTaxonomy();
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    // Auto-generate slug
    const generated = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setSlug(generated);
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        sku: `SKU-${Date.now().toString().slice(-4)}`,
        name: "Standard Configuration",
        priceUsd: basePriceUsd,
        compareAtPriceUsd: "",
        stock: 20,
        color: "Silver",
        storage: "256GB",
        ram: "8GB",
        images: [
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
        ],
        isDefault: false,
      },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      alert("A product must contain at least one hardware variant.");
      return;
    }
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleAddSpec = () => {
    setSpecs([
      ...specs,
      { group: "Hardware", name: "Specification", value: "Value" },
    ]);
  };

  const handleRemoveSpec = (index: number) => {
    setSpecs(specs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandId || !categoryId) {
      setErrorMessage("Please select both a brand and category.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        subtitle: subtitle.trim() || undefined,
        description: description.trim(),
        brandId,
        categoryId,
        basePrice: Math.round(Number(basePriceUsd) * 100), // to cents
        isFeatured,
        isPublished,
        tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
        variants: variants.map((v) => ({
          sku: v.sku.trim(),
          name: v.name.trim(),
          price: Math.round(Number(v.priceUsd) * 100),
          compareAtPrice: v.compareAtPriceUsd
            ? Math.round(Number(v.compareAtPriceUsd) * 100)
            : undefined,
          stock: Number(v.stock),
          color: v.color || undefined,
          storage: v.storage || undefined,
          ram: v.ram || undefined,
          images: v.images,
          isDefault: !!v.isDefault,
        })),
        specifications: specs.map((s, idx) => ({
          group: s.group.trim(),
          name: s.name.trim(),
          value: s.value.trim(),
          order: idx,
        })),
      };

      await adminApi.products.create(payload);
      router.push("/products");
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create product");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Navigation */}
      <div className="flex items-center space-x-3">
        <Link
          href="/products"
          className="p-2 rounded-xl bg-void-900 border border-white/10 text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Add New Hardware Product
          </h2>
          <p className="text-xs text-neutral-400">
            Define attributes, microarchitectural specs, variants, and inventory levels.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic Information */}
        <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
            1. General Product Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-neutral-300">Product Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Nothing Phone (3) Pro"
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-300">URL Slug *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="nothing-phone-3-pro"
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs text-neutral-300">Subtitle / Tagline</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Glyph matrix lighting with Snapdragon 8 Gen 4"
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs text-neutral-300">Description *</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Technical breakdown of device materials, processor capabilities, and package contents..."
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-300">Brand *</label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary-500 cursor-pointer"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-300">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-primary-500 cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-300">Base Price ($ USD) *</label>
              <input
                type="number"
                min="1"
                required
                value={basePriceUsd}
                onChange={(e) => setBasePriceUsd(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white font-mono focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-neutral-300">Keywords (Comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white font-mono focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Hardware Variants Builder */}
        <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              2. Hardware Variants & SKUs ({variants.length})
            </h3>
            <Button
              type="button"
              variant="glass"
              size="sm"
              onClick={handleAddVariant}
              className="text-xs flex items-center space-x-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Variant</span>
            </Button>
          </div>

          <div className="space-y-4">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-void-850 border border-white/5 space-y-3 relative"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-primary-400 font-mono">
                    Variant #{idx + 1}
                  </span>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="text-neutral-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-neutral-400 block mb-1">SKU</label>
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].sku = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Variant Name</label>
                    <input
                      type="text"
                      required
                      value={v.name}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].name = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Price ($ USD)</label>
                    <input
                      type="number"
                      required
                      value={v.priceUsd}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].priceUsd = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Stock Units</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={v.stock}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].stock = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Color (Optional)</label>
                    <input
                      type="text"
                      value={v.color || ""}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].color = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-400 block mb-1">Storage (Optional)</label>
                    <input
                      type="text"
                      value={v.storage || ""}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].storage = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-void-900 border border-white/10 rounded-lg p-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Technical Specifications */}
        <div className="rounded-3xl bg-void-900 border border-white/10 p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              3. Grouped Hardware Specifications ({specs.length})
            </h3>
            <Button
              type="button"
              variant="glass"
              size="sm"
              onClick={handleAddSpec}
              className="text-xs flex items-center space-x-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Spec Row</span>
            </Button>
          </div>

          <div className="space-y-3">
            {specs.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Group (e.g. Performance)"
                  value={s.group}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].group = e.target.value;
                    setSpecs(updated);
                  }}
                  className="w-1/4 bg-void-850 border border-white/10 rounded-lg p-2 text-white font-medium"
                />
                <input
                  type="text"
                  placeholder="Feature Name (e.g. CPU)"
                  value={s.name}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].name = e.target.value;
                    setSpecs(updated);
                  }}
                  className="w-1/4 bg-void-850 border border-white/10 rounded-lg p-2 text-white"
                />
                <input
                  type="text"
                  placeholder="Spec Value (e.g. Apple M3 Max)"
                  value={s.value}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].value = e.target.value;
                    setSpecs(updated);
                  }}
                  className="flex-1 bg-void-850 border border-white/10 rounded-lg p-2 text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSpec(idx)}
                  className="text-neutral-500 hover:text-rose-400 p-2"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Publishing Status */}
        <div className="rounded-3xl bg-void-900 border border-white/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-6">
            <label className="flex items-center space-x-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded bg-void-800 border-white/20 text-primary-500 focus:ring-0"
              />
              <span>Publish Immediately to Customer Storefront</span>
            </label>

            <label className="flex items-center space-x-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded bg-void-800 border-white/20 text-accent-violet focus:ring-0"
              />
              <span>Feature on Homepage Bento Grid</span>
            </label>
          </div>

          <Button
            type="submit"
            variant="glow"
            size="lg"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span>Syncing into Search Engine...</span>
              </>
            ) : (
              <span>Create & Publish Product</span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
