"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  Trash2,
  ShieldCheck,
  MessageSquare,
  Loader2,
  RefreshCw,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { adminApi } from "../../lib/admin-api";
import { useAdminAuth } from "../../lib/auth-context";
import { Button } from "@techstore/ui";

export default function AdminReviewsPage() {
  const { hasRole } = useAdminAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 15,
    totalPages: 1,
  });
  const [filterState, setFilterState] = useState<"ALL" | "APPROVED" | "PENDING">("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchReviews = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const data = await adminApi.reviews.list(page, 15);
      setReviews(data.reviews || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 },
      );
    } catch (err: any) {
      console.error("Failed to load reviews:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews(1);
  }, [fetchReviews]);

  const handleModerate = async (id: string, isApproved: boolean) => {
    setActionLoadingId(id);
    try {
      await adminApi.reviews.moderate(id, isApproved);
      // Update local state smoothly
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isApproved } : r)),
      );
    } catch (err: any) {
      alert(err.message || "Failed to moderate review");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoadingId(id);
    try {
      await adminApi.reviews.delete(id);
      setDeleteConfirmId(null);
      await fetchReviews(pagination.page);
    } catch (err: any) {
      alert(err.message || "Failed to delete review");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (filterState === "APPROVED") return r.isApproved === true;
    if (filterState === "PENDING") return r.isApproved === false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Customer Reviews & Moderation
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Audit customer feedback, verify authenticity, and approve or reject submissions to prevent spam.
          </p>
        </div>

        <button
          onClick={() => fetchReviews(pagination.page)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 text-neutral-300 text-xs border border-white/10 transition-colors w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setFilterState("ALL")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterState === "ALL"
              ? "bg-primary-500 text-white shadow-lg shadow-primary-500/20"
              : "bg-void-900 border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          All Reviews ({reviews.length})
        </button>
        <button
          onClick={() => setFilterState("APPROVED")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterState === "APPROVED"
              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
              : "bg-void-900 border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          Approved ({reviews.filter((r) => r.isApproved).length})
        </button>
        <button
          onClick={() => setFilterState("PENDING")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterState === "PENDING"
              ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
              : "bg-void-900 border border-white/10 text-neutral-400 hover:text-white"
          }`}
        >
          Pending / Hidden ({reviews.filter((r) => !r.isApproved).length})
        </button>
      </div>

      {/* Reviews Table */}
      <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden shadow-2xl">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
            <p className="text-xs text-neutral-400">Loading customer reviews...</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <MessageSquare className="h-10 w-10 mx-auto text-neutral-600" />
            <div className="text-sm font-bold text-white">No reviews found</div>
            <p className="text-xs text-neutral-400">
              There are currently no reviews in this category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-void-850/60 text-neutral-400">
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Author</th>
                  <th className="p-4 font-semibold">Rating & Review</th>
                  <th className="p-4 font-semibold">Verification</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredReviews.map((r) => {
                  const authorName = r.user?.name || "Customer";
                  const authorEmail = r.user?.email || "No email";
                  const isActioning = actionLoadingId === r.id;

                  return (
                    <tr key={r.id} className="hover:bg-white/2 transition-colors">
                      {/* Product */}
                      <td className="p-4 align-top">
                        <div className="font-bold text-white max-w-[200px] truncate">
                          {r.product?.title || "Unknown Product"}
                        </div>
                        {r.product?.slug && (
                          <a
                            href={`http://localhost:3000/products/${r.product.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-primary-400 hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <span>View on Store</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </td>

                      {/* Author */}
                      <td className="p-4 align-top">
                        <div className="font-semibold text-white">{authorName}</div>
                        <div className="text-[10px] text-neutral-400 font-mono truncate max-w-[180px]">
                          {authorEmail}
                        </div>
                        <div className="text-[10px] text-neutral-500 mt-1">
                          {new Date(r.createdAt).toLocaleDateString("en-US", {
                            dateStyle: "medium",
                          })}
                        </div>
                      </td>

                      {/* Rating & Review Content */}
                      <td className="p-4 align-top max-w-md">
                        <div className="flex items-center space-x-1 mb-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= r.rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-neutral-700"
                              }`}
                            />
                          ))}
                          <span className="text-[11px] font-mono font-bold text-neutral-300 ml-1">
                            {r.rating}/5
                          </span>
                        </div>
                        {r.title && (
                          <div className="font-bold text-white mb-1">{r.title}</div>
                        )}
                        <p className="text-neutral-300 text-xs leading-relaxed line-clamp-3">
                          {r.comment}
                        </p>
                      </td>

                      {/* Verified Badge */}
                      <td className="p-4 align-top">
                        {r.isVerifiedPurchase ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <ShieldCheck className="h-3 w-3" />
                            <span>Verified Buyer</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-500">
                            Unverified
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4 align-top">
                        {r.isApproved ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                            Live
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-400 border border-amber-500/20">
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Moderation Actions */}
                      <td className="p-4 align-top text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {isActioning ? (
                            <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                          ) : deleteConfirmId === r.id ? (
                            <div className="flex items-center space-x-1.5">
                              <button
                                onClick={() => handleDelete(r.id)}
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
                              {hasRole(["SUPER_ADMIN", "MANAGER", "CONTENT_EDITOR"]) && (
                                <>
                                  {r.isApproved ? (
                                    <button
                                      onClick={() => handleModerate(r.id, false)}
                                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-colors"
                                      title="Reject / Hide from catalog"
                                    >
                                      <ThumbsDown className="h-3.5 w-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleModerate(r.id, true)}
                                      className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-colors"
                                      title="Approve review"
                                    >
                                      <ThumbsUp className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </>
                              )}

                              {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                                <button
                                  onClick={() => setDeleteConfirmId(r.id)}
                                  className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                                  title="Delete permanently"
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

        {/* Pagination footer */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400 bg-void-950/40">
            <div>
              Showing Page {pagination.page} of {pagination.totalPages} ({pagination.total} total reviews)
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="glass"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchReviews(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="glass"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchReviews(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
