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
    <div className="space-y-6 animate-fade-in pb-12 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-studio-border">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
            Moderation
          </div>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Customer Reviews
          </h2>
          <p className="text-xs text-studio-ink-secondary mt-1">
            Approve, hide, or remove submitted product reviews.
          </p>
        </div>

        <button
          onClick={() => fetchReviews(pagination.page)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-studio-subtle text-studio-ink text-xs border border-studio-border transition-colors w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(
          [
            { key: "ALL", label: `All (${reviews.length})` },
            { key: "APPROVED", label: `Live (${reviews.filter((r) => r.isApproved).length})` },
            { key: "PENDING", label: `Hidden (${reviews.filter((r) => !r.isApproved).length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterState(tab.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
              filterState === tab.key
                ? "bg-studio-ink text-studio-canvas border-studio-ink"
                : "bg-white border-studio-border text-studio-ink-secondary hover:text-studio-ink hover:border-studio-border-strong"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg bg-white border border-studio-border overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
            <p className="text-xs text-studio-ink-muted">Loading reviews...</p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <MessageSquare className="h-8 w-8 mx-auto text-studio-ink-muted" />
            <div className="text-sm font-semibold text-studio-ink">No reviews found</div>
            <p className="text-xs text-studio-ink-secondary">
              There are currently no reviews in this view.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-studio-border bg-studio-canvas text-studio-ink-muted font-mono text-[11px] uppercase">
                  <th className="p-4 font-medium">Product</th>
                  <th className="p-4 font-medium">Author</th>
                  <th className="p-4 font-medium">Review</th>
                  <th className="p-4 font-medium">Verified</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-studio-border">
                {filteredReviews.map((r) => {
                  const authorName = r.user?.name || "Customer";
                  const authorEmail = r.user?.email || "No email";
                  const isActioning = actionLoadingId === r.id;

                  return (
                    <tr key={r.id} className="hover:bg-studio-canvas/50 transition-colors">
                      <td className="p-4 align-top">
                        <div className="font-semibold text-studio-ink max-w-[200px] truncate">
                          {r.product?.title || "Unknown Product"}
                        </div>
                        {r.product?.slug && (
                          <a
                            href={`http://localhost:3000/products/${r.product.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-studio-ink-secondary hover:text-studio-signal inline-flex items-center gap-1 mt-0.5"
                          >
                            <span>View product</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </td>

                      <td className="p-4 align-top">
                        <div className="font-medium text-studio-ink">{authorName}</div>
                        <div className="text-[10px] text-studio-ink-muted font-mono truncate max-w-[180px]">
                          {authorEmail}
                        </div>
                        <div className="text-[10px] text-studio-ink-muted mt-0.5">
                          {new Date(r.createdAt).toLocaleDateString("en-US", {
                            dateStyle: "medium",
                          })}
                        </div>
                      </td>

                      <td className="p-4 align-top max-w-md">
                        <div className="flex items-center gap-0.5 mb-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3 w-3 ${
                                star <= r.rating
                                  ? "text-studio-ink fill-studio-ink"
                                  : "text-studio-border-strong"
                              }`}
                            />
                          ))}
                          <span className="text-[11px] font-mono text-studio-ink-muted ml-1">
                            {r.rating}/5
                          </span>
                        </div>
                        {r.title && (
                          <div className="font-semibold text-studio-ink mb-0.5">{r.title}</div>
                        )}
                        <p className="text-studio-ink-secondary text-xs leading-relaxed line-clamp-3">
                          {r.comment}
                        </p>
                      </td>

                      <td className="p-4 align-top">
                        {r.isVerifiedPurchase ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-semibold bg-[#ebf5ef] text-[#1b6b46] border border-[#c3e3d1]">
                            <ShieldCheck className="h-3 w-3" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-studio-ink-muted">Unverified</span>
                        )}
                      </td>

                      <td className="p-4 align-top">
                        {r.isApproved ? (
                          <span className="font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-[#ebf5ef] text-[#1b6b46] border border-[#c3e3d1]">
                            Live
                          </span>
                        ) : (
                          <span className="font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-[#fbf3e7] text-[#9a5b13] border border-[#edd4b0]">
                            Hidden
                          </span>
                        )}
                      </td>

                      <td className="p-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isActioning ? (
                            <Loader2 className="h-4 w-4 animate-spin text-studio-ink-muted" />
                          ) : deleteConfirmId === r.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleDelete(r.id)}
                                className="px-2 py-1 rounded bg-[#b93226] text-white font-medium text-[11px]"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 rounded bg-studio-subtle text-studio-ink-secondary text-[11px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              {hasRole(["SUPER_ADMIN", "MANAGER", "CONTENT_EDITOR"]) &&
                                (r.isApproved ? (
                                  <button
                                    onClick={() => handleModerate(r.id, false)}
                                    className="p-1.5 rounded-md text-[#9a5b13] hover:bg-[#fbf3e7] transition-colors"
                                    title="Hide review"
                                  >
                                    <ThumbsDown className="h-3.5 w-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleModerate(r.id, true)}
                                    className="p-1.5 rounded-md text-[#1b6b46] hover:bg-[#ebf5ef] transition-colors"
                                    title="Approve review"
                                  >
                                    <ThumbsUp className="h-3.5 w-3.5" />
                                  </button>
                                ))}

                              {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                                <button
                                  onClick={() => setDeleteConfirmId(r.id)}
                                  className="p-1.5 rounded-md text-studio-ink-muted hover:text-[#b93226] hover:bg-[#fceeeb] transition-colors"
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

        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-studio-border flex items-center justify-between text-xs text-studio-ink-muted bg-studio-canvas">
            <div>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} reviews)
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchReviews(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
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
