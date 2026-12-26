"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import { adminApi } from "../../../lib/admin-api";
import { Button } from "@techstore/ui";

export default function NewProductPage() {
  const router = useRouter();
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [basePriceUsd, setBasePriceUsd] = useState("999");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [tagsInput, setTagsInput] = useState("flagship, hardware");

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

  const [specs, setSpecs] = useState<any[]>([
    { group: "Performance", name: "Processor", value: "Apple A18 Pro" },
    { group: "Display", name: "Screen Size", value: "6.7-inch 120Hz OLED" },
    { group: "Battery", name: "Capacity", value: "4800 mAh · USB-C PD" },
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
      alert("A product must have at least one variant.");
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
        basePrice: Math.round(Number(basePriceUsd) * 100),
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

  const fieldClass =
    "w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink";

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-16">
      <div className="flex items-center gap-3 pb-5 border-b border-studio-border">
        <Link
          href="/products"
          className="h-9 w-9 flex items-center justify-center rounded-md bg-white border border-studio-border text-studio-ink-secondary hover:text-studio-ink"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight">
            Add Product
          </h2>
          <p className="text-xs text-studio-ink-secondary">
            Configure product details, variants, stock counts, and technical datasheet rows.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1 */}
        <div className="rounded-lg bg-white border border-studio-border p-6 space-y-4">
          <h3 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
            01 · Product Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Product Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Nothing Phone (3)"
                className={fieldClass}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">URL Slug *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="nothing-phone-3"
                className={`${fieldClass} font-mono`}
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Subtitle</label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short one-line hardware summary"
                className={fieldClass}
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Description *</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Materials, display details, connectivity, and what's in the box..."
                className={fieldClass}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Brand *</label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className={`${fieldClass} cursor-pointer`}
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={`${fieldClass} cursor-pointer`}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Base Price (USD) *</label>
              <input
                type="number"
                min="1"
                required
                value={basePriceUsd}
                onChange={(e) => setBasePriceUsd(e.target.value)}
                className={`${fieldClass} font-mono`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-studio-ink-secondary">Tags (comma separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className={`${fieldClass} font-mono`}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Variants */}
        <div className="rounded-lg bg-white border border-studio-border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
              02 · Variants &amp; SKUs ({variants.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddVariant}
              className="text-xs gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Variant</span>
            </Button>
          </div>

          <div className="space-y-4">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="p-4 rounded-md bg-studio-canvas border border-studio-border space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-studio-border">
                  <span className="font-mono text-xs font-semibold text-studio-ink">
                    Variant #{idx + 1}
                  </span>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="text-studio-ink-muted hover:text-[#b93226] p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-studio-ink-secondary block mb-1">SKU</label>
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].sku = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-studio-ink-secondary block mb-1">Variant Label</label>
                    <input
                      type="text"
                      required
                      value={v.name}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].name = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink"
                    />
                  </div>

                  <div>
                    <label className="text-studio-ink-secondary block mb-1">Price (USD)</label>
                    <input
                      type="number"
                      required
                      value={v.priceUsd}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].priceUsd = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-studio-ink-secondary block mb-1">Stock Units</label>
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
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-studio-ink-secondary block mb-1">Finish / Color</label>
                    <input
                      type="text"
                      value={v.color || ""}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].color = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink"
                    />
                  </div>

                  <div>
                    <label className="text-studio-ink-secondary block mb-1">Storage</label>
                    <input
                      type="text"
                      value={v.storage || ""}
                      onChange={(e) => {
                        const updated = [...variants];
                        updated[idx].storage = e.target.value;
                        setVariants(updated);
                      }}
                      className="w-full bg-white border border-studio-border-strong rounded px-2.5 py-1.5 text-studio-ink font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Specifications */}
        <div className="rounded-lg bg-white border border-studio-border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
              03 · Technical Specifications ({specs.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSpec}
              className="text-xs gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Row</span>
            </Button>
          </div>

          <div className="space-y-2.5">
            {specs.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Group"
                  value={s.group}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].group = e.target.value;
                    setSpecs(updated);
                  }}
                  className="w-1/4 bg-studio-canvas border border-studio-border-strong rounded px-2.5 py-2 text-studio-ink font-medium"
                />
                <input
                  type="text"
                  placeholder="Attribute"
                  value={s.name}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].name = e.target.value;
                    setSpecs(updated);
                  }}
                  className="w-1/4 bg-studio-canvas border border-studio-border-strong rounded px-2.5 py-2 text-studio-ink"
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={s.value}
                  onChange={(e) => {
                    const updated = [...specs];
                    updated[idx].value = e.target.value;
                    setSpecs(updated);
                  }}
                  className="flex-1 bg-studio-canvas border border-studio-border-strong rounded px-2.5 py-2 text-studio-ink font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSpec(idx)}
                  className="text-studio-ink-muted hover:text-[#b93226] p-2"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Publish */}
        <div className="rounded-lg bg-white border border-studio-border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-xs text-studio-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-studio-border-strong accent-studio-ink"
              />
              <span>Publish to Storefront</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-studio-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-studio-border-strong accent-studio-ink"
              />
              <span>Feature on Homepage</span>
            </label>
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Product...</span>
              </span>
            ) : (
              <span>Create &amp; Publish</span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
