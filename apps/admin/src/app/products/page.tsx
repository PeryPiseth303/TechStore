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
    <div className="space-y-6 animate-fade-in max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-studio-border">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
            Catalog Management
          </div>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Product Inventory
          </h2>
          <p className="text-xs text-studio-ink-secondary mt-1">
            Manage product variants, pricing, inventory levels, and storefront status.
          </p>
        </div>

        <Link href="/products/new">
          <Button variant="default" size="sm" className="flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            <span>New Product</span>
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex gap-2.5 max-w-md">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-studio-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, brand, or slug..."
            className="w-full bg-white border border-studio-border-strong rounded-md pl-9 pr-3 py-2 text-xs text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
          />
        </div>
        <Button type="submit" variant="outline" size="sm" className="text-xs">
          Filter
        </Button>
      </form>

      <div className="rounded-lg bg-white border border-studio-border overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
            <p className="text-xs text-studio-ink-muted">Loading inventory...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Package className="h-8 w-8 mx-auto text-studio-ink-muted" />
            <div className="text-sm font-semibold text-studio-ink">No products found</div>
            <p className="text-xs text-studio-ink-secondary">
              Adjust your search filter or add a new product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-studio-border bg-studio-canvas text-studio-ink-muted font-mono text-[11px] uppercase">
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">Brand / Category</th>
                  <th className="p-4 font-medium">Base Price</th>
                  <th className="p-4 font-medium">Stock</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-studio-border">
                {products.map((p) => {
                  const totalStock = (p.variants || []).reduce(
                    (acc: number, v: any) => acc + (v.stock || 0),
                    0,
                  );
                  const thumbnail =
                    p.variants?.[0]?.images?.[0] ||
                    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop";

                  return (
                    <tr key={p.id} className="hover:bg-studio-canvas/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 rounded bg-studio-subtle border border-studio-border overflow-hidden flex-shrink-0">
                            <Image
                              src={thumbnail}
                              alt={p.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-studio-ink truncate max-w-xs">
                              {p.title}
                            </div>
                            <div className="font-mono text-[10px] text-studio-ink-muted">
                              /{p.slug}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="font-medium text-studio-ink">{p.brand?.name}</div>
                        <div className="text-[11px] text-studio-ink-muted">
                          {p.category?.name}
                        </div>
                      </td>

                      <td className="p-4 font-mono font-semibold text-studio-ink tabular-nums">
                        {formatPrice(p.basePrice)}
                      </td>

                      <td className="p-4">
                        <div className="font-mono text-studio-ink">
                          {p.variants?.length || 0} variants
                        </div>
                        <div className="text-[11px] font-mono">
                          {totalStock <= 5 ? (
                            <span className="text-[#9a5b13] font-semibold inline-flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              {totalStock} in stock
                            </span>
                          ) : (
                            <span className="text-studio-ink-muted">
                              {totalStock} in stock
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase border ${
                            p.isPublished
                              ? "bg-[#ebf5ef] text-[#1b6b46] border-[#c3e3d1]"
                              : "bg-studio-subtle text-studio-ink-muted border-studio-border"
                          }`}
                        >
                          {p.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {deleteConfirmId === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleDelete(p.id)}
                                className="px-2 py-1 rounded bg-[#b93226] text-white font-medium text-[11px] hover:bg-[#9c281e]"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 rounded bg-studio-subtle text-studio-ink-secondary text-[11px] hover:text-studio-ink"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                              <button
                                onClick={() => setDeleteConfirmId(p.id)}
                                className="p-1.5 rounded-md text-studio-ink-muted hover:text-[#b93226] hover:bg-[#fceeeb] transition-colors"
                                title="Delete product"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )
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
