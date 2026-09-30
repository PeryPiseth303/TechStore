"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Plus,
  Search,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { adminApi } from "../../lib/admin-api";
import { formatPrice } from "../../lib/utils";
import { useAdminAuth } from "../../lib/auth-context";
import { Button } from "@techstore/ui";

export default function AdminProductsPage() {
  const { hasRole } = useAdminAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchProducts = async (page = 1, search = "") => {
    setIsLoading(true);
    try {
      const data = await adminApi.products.list({ page, search, limit: 15 });
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 });
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts(1, searchTerm);
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.products.delete(id);
      setDeleteConfirmId(null);
      await fetchProducts(pagination.page, searchTerm);
    } catch (err: any) {
      alert(err.message || "Failed to delete product");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Product Inventory
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Manage flagship specifications, pricing, inventory stock, and catalog visibility.
          </p>
        </div>

        <Link href="/products/new">
          <Button variant="glow" size="sm" className="flex items-center space-x-1.5">
            <Plus className="h-4 w-4" />
            <span>Create Product</span>
          </Button>
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-3 max-w-md">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, brand, or specs..."
            className="w-full bg-void-900 border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
          />
        </div>
        <Button type="submit" variant="glass" size="sm" className="text-xs">
          Filter
        </Button>
      </form>

      {/* Products Table */}
      <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden shadow-2xl">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
            <p className="text-xs text-neutral-400">Loading catalog inventory...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Package className="h-10 w-10 mx-auto text-neutral-600" />
            <div className="text-sm font-bold text-white">No products found</div>
            <p className="text-xs text-neutral-400">
              Try adjusting your query or create a new product above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-void-850/60 text-neutral-400">
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Brand & Category</th>
                  <th className="p-4 font-semibold">Base Price</th>
                  <th className="p-4 font-semibold">Variants / Stock</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((p) => {
                  const totalStock = (p.variants || []).reduce(
                    (acc: number, v: any) => acc + (v.stock || 0),
                    0,
                  );
                  const thumbnail =
                    p.variants?.[0]?.images?.[0] ||
                    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop";

                  return (
                    <tr key={p.id} className="hover:bg-white/2 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative h-12 w-12 rounded-xl bg-void-850 border border-white/5 overflow-hidden flex-shrink-0">
                            <Image
                              src={thumbnail}
                              alt={p.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate max-w-xs">
                              {p.title}
                            </div>
                            <div className="text-[10px] text-neutral-500 font-mono">
                              /{p.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-medium text-white">{p.brand?.name}</div>
                        <div className="text-[10px] text-neutral-400">
                          {p.category?.name}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-bold text-white">
                        {formatPrice(p.basePrice)}
                      </td>

                      <td className="p-4">
                        <div className="font-mono text-white">
                          {p.variants?.length || 0} variants
                        </div>
                        <div className="text-[10px] font-mono">
                          {totalStock <= 5 ? (
                            <span className="text-amber-400 font-bold flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              {totalStock} in stock
                            </span>
                          ) : (
                            <span className="text-neutral-400">
                              {totalStock} in stock
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            p.isPublished
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-neutral-800 text-neutral-400"
                          }`}
                        >
                          {p.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {deleteConfirmId === p.id ? (
                            <div className="flex items-center space-x-1.5">
                              <button
                                onClick={() => handleDelete(p.id)}
                                className="px-2 py-1 rounded bg-rose-600 text-white font-bold text-[10px] hover:bg-rose-500"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 rounded bg-void-800 text-neutral-400 text-[10px] hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                                <button
                                  onClick={() => setDeleteConfirmId(p.id)}
                                  className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                                  title="Delete product"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
