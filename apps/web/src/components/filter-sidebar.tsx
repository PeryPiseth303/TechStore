"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Star } from "lucide-react";
import { Button } from "@techstore/ui";

interface FilterSidebarProps {
  categories?: any[];
  brands?: any[];
}

export function FilterSidebar({ categories = [], brands = [] }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("categorySlug") || searchParams.get("category") || "";
  const currentBrand = searchParams.get("brandSlug") || searchParams.get("brand") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentMinRating = searchParams.get("minRating") || "";
  const currentRams = searchParams.getAll("ram");
  const currentStorages = searchParams.getAll("storage");

  const [minPrice, setMinPrice] = React.useState(
    currentMinPrice ? String(Number(currentMinPrice) / 100) : "",
  );
  const [maxPrice, setMaxPrice] = React.useState(
    currentMaxPrice ? String(Number(currentMaxPrice) / 100) : "",
  );

  const updateFilters = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const toggleArrayFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.getAll(key);
    params.delete(key);

    if (existing.includes(value)) {
      existing.filter((v) => v !== value).forEach((v) => params.append(key, v));
    } else {
      [...existing, value].forEach((v) => params.append(key, v));
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) {
      params.set("minPrice", String(Math.round(Number(minPrice) * 100)));
    } else {
      params.delete("minPrice");
    }
    if (maxPrice) {
      params.set("maxPrice", String(Math.round(Number(maxPrice) * 100)));
    } else {
      params.delete("maxPrice");
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const handleReset = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  const hasActiveFilters =
    currentCategory ||
    currentBrand ||
    currentMinPrice ||
    currentMaxPrice ||
    currentMinRating ||
    currentRams.length > 0 ||
    currentStorages.length > 0;

  const ramOptions = ["8GB", "16GB", "18GB", "32GB", "36GB", "64GB", "128GB"];
  const storageOptions = ["128GB", "256GB", "512GB", "1TB", "2TB"];

  return (
    <aside className="w-full space-y-6 text-sm text-studio-ink-secondary">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-studio-border">
        <span className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Refine Catalog
        </span>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-xs text-studio-signal hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Category
        </h4>
        <div className="space-y-0.5">
          <button
            onClick={() => updateFilters("categorySlug", null)}
            className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center justify-between ${
              !currentCategory
                ? "bg-studio-ink text-studio-canvas font-medium"
                : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
            }`}
          >
            <span>All Categories</span>
          </button>

          {categories.map((cat) => {
            const isSelected = currentCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => updateFilters("categorySlug", isSelected ? null : cat.slug)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-studio-ink text-studio-canvas font-medium"
                    : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
                }`}
              >
                <span>{cat.name}</span>
                {cat._count?.products !== undefined && (
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      isSelected ? "text-studio-canvas/70" : "text-studio-ink-muted"
                    }`}
                  >
                    {cat._count.products}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2 pt-4 border-t border-studio-border">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Brand
        </h4>
        <div className="space-y-0.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const isSelected = currentBrand === brand.slug;
            return (
              <button
                key={brand.id}
                onClick={() => updateFilters("brandSlug", isSelected ? null : brand.slug)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-studio-ink text-studio-canvas font-medium"
                    : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
                }`}
              >
                <span>{brand.name}</span>
                {brand._count?.products !== undefined && (
                  <span
                    className={`text-[10px] font-mono tabular-nums ${
                      isSelected ? "text-studio-canvas/70" : "text-studio-ink-muted"
                    }`}
                  >
                    {brand._count.products}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-4 border-t border-studio-border">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Price (USD)
        </h4>
        <form onSubmit={handlePriceSubmit} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-mono text-studio-ink-muted block mb-1">
                Min
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-2.5 py-1.5 text-xs font-mono text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-studio-ink-muted block mb-1">
                Max
              </label>
              <input
                type="number"
                min="0"
                placeholder="4000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-2.5 py-1.5 text-xs font-mono text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
              />
            </div>
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full h-8 text-xs">
            Apply Range
          </Button>
        </form>
      </div>

      {/* Memory */}
      <div className="space-y-2.5 pt-4 border-t border-studio-border">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Memory (RAM)
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {ramOptions.map((ram) => {
            const isChecked = currentRams.includes(ram);
            return (
              <button
                key={ram}
                type="button"
                onClick={() => toggleArrayFilter("ram", ram)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
                  isChecked
                    ? "bg-studio-ink text-studio-canvas border-studio-ink font-medium"
                    : "bg-studio-canvas text-studio-ink-secondary border-studio-border hover:border-studio-border-strong hover:text-studio-ink"
                }`}
              >
                {ram}
              </button>
            );
          })}
        </div>
      </div>

      {/* Storage */}
      <div className="space-y-2.5 pt-4 border-t border-studio-border">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Storage
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {storageOptions.map((storage) => {
            const isChecked = currentStorages.includes(storage);
            return (
              <button
                key={storage}
                type="button"
                onClick={() => toggleArrayFilter("storage", storage)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors border ${
                  isChecked
                    ? "bg-studio-ink text-studio-canvas border-studio-ink font-medium"
                    : "bg-studio-canvas text-studio-ink-secondary border-studio-border hover:border-studio-border-strong hover:text-studio-ink"
                }`}
              >
                {storage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2 pt-4 border-t border-studio-border">
        <h4 className="font-mono text-[11px] font-semibold text-studio-ink uppercase tracking-wider">
          Customer Rating
        </h4>
        <div className="space-y-1">
          {[4, 3].map((r) => {
            const isSelected = currentMinRating === String(r);
            return (
              <button
                key={r}
                onClick={() => updateFilters("minRating", isSelected ? null : String(r))}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center gap-2 ${
                  isSelected
                    ? "bg-studio-ink text-studio-canvas font-medium"
                    : "text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
                }`}
              >
                <Star className={`h-3 w-3 ${isSelected ? "fill-studio-canvas" : "fill-studio-ink"}`} />
                <span>{r}.0 &amp; above</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
