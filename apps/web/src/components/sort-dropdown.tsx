"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";

export function SortDropdown() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") || "newest";

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", e.target.value);
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex items-center space-x-2 text-xs">
      <ArrowUpDown className="h-3.5 w-3.5 text-neutral-400" />
      <span className="text-neutral-400">Sort by:</span>
      <select
        value={currentSort}
        onChange={handleSortChange}
        className="bg-void-900 border border-white/10 rounded-lg px-2.5 py-1 text-white text-xs focus:outline-none focus:border-primary-500 cursor-pointer"
      >
        <option value="newest">Newest Arrivals</option>
        <option value="popular">Most Popular</option>
        <option value="rating_desc">Highest Rated</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
      </select>
    </div>
  );
}
