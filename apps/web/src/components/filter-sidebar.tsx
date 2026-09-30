"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Star } from "lucide-react";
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

  const [minPrice, setMinPrice] = React.useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = React.useState(currentMaxPrice);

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
      params.set("minPrice", String(Number(minPrice) * 100)); // convert USD to cents
    } else {
      params.delete("minPrice");
    }
    if (maxPrice) {
      params.set("maxPrice", String(Number(maxPrice) * 100)); // convert USD to cents
    } else {
      params.delete("maxPrice");
    }
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const handleReset = () => {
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
    <aside className="w-full space-y-6 text-sm text-neutral-300">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-primary-400" />
          <span className="font-bold text-white uppercase text-xs tracking-wider">
            Filters
          </span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 text-xs text-neutral-400 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Categories
        </h4>
        <div className="space-y-1">
          <button
            onClick={() => updateFilters("categorySlug", null)}
            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
              !currentCategory
                ? "bg-primary-500/20 text-primary-300 font-semibold border border-primary-500/30"
                : "text-neutral-400 hover:text-white hover:bg-white/5"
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
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-primary-500/20 text-primary-300 font-semibold border border-primary-500/30"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{cat.name}</span>
                {cat._count?.products !== undefined && (
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {cat._count.products}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Brands
        </h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const isSelected = currentBrand === brand.slug;
            return (
              <button
                key={brand.id}
                onClick={() => updateFilters("brandSlug", isSelected ? null : brand.slug)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-primary-500/20 text-primary-300 font-semibold border border-primary-500/30"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{brand.name}</span>
                {brand._count?.products !== undefined && (
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {brand._count.products}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Price Range ($ USD)
        </h4>
        <form onSubmit={handlePriceSubmit} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-neutral-500 block mb-1">Min ($)</label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-neutral-500 block mb-1">Max ($)</label>
              <input
                type="number"
                min="0"
                placeholder="4000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-void-850 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
          <Button type="submit" variant="glass" size="sm" className="w-full text-xs py-1">
            Apply Price
          </Button>
        </form>
      </div>

      {/* Unified RAM Memory */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Unified Memory (RAM)
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {ramOptions.map((ram) => {
            const isChecked = currentRams.includes(ram);
            return (
              <button
                key={ram}
                type="button"
                onClick={() => toggleArrayFilter("ram", ram)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors border ${
                  isChecked
                    ? "bg-primary-500 text-white border-primary-400 font-bold"
                    : "bg-void-850 text-neutral-300 border-white/10 hover:border-white/20"
                }`}
              >
                {ram}
              </button>
            );
          })}
        </div>
      </div>

      {/* Solid State Storage */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Fast Storage (SSD)
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {storageOptions.map((storage) => {
            const isChecked = currentStorages.includes(storage);
            return (
              <button
                key={storage}
                type="button"
                onClick={() => toggleArrayFilter("storage", storage)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors border ${
                  isChecked
                    ? "bg-accent-violet text-white border-accent-violet font-bold"
                    : "bg-void-850 text-neutral-300 border-white/10 hover:border-white/20"
                }`}
              >
                {storage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
          Customer Rating
        </h4>
        <div className="space-y-1">
          {[4, 3].map((r) => {
            const isSelected = currentMinRating === String(r);
            return (
              <button
                key={r}
                onClick={() => updateFilters("minRating", isSelected ? null : String(r))}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center space-x-2 ${
                  isSelected
                    ? "bg-primary-500/20 text-white font-semibold"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex text-amber-400">
                  <Star className="h-3 w-3 fill-current" />
                </div>
                <span>{r} Stars & Above</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
