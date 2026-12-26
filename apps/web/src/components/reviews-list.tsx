"use client";

import React, { useState } from "react";
import { Star, CheckCircle2, MessageSquarePlus } from "lucide-react";
import { formatDate } from "../lib/utils";
import { api } from "../lib/api";
import { Button } from "@techstore/ui";

interface ReviewsListProps {
  productId: string;
  initialReviews: any[];
  rating: number;
  reviewCount: number;
}

export function ReviewsList({
  productId,
  initialReviews,
  rating,
  reviewCount,
}: ReviewsListProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      const created = await api.reviews.create(productId, {
        rating: newRating,
        title: newTitle.trim() || undefined,
        comment: newComment.trim(),
      });
      setReviews([created, ...reviews]);
      setSuccessMsg("Your review has been published.");
      setShowForm(false);
      setNewTitle("");
      setNewComment("");
    } catch (err: any) {
      setErrorMsg(err.message || "Please sign in to submit a review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="rounded-lg bg-white border border-studio-border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="font-mono text-4xl font-semibold text-studio-ink tabular-nums">
            {rating > 0 ? rating.toFixed(1) : "5.0"}
          </div>
          <div className="space-y-1">
            <div className="flex text-studio-ink">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= Math.round(rating || 5)
                      ? "fill-studio-ink text-studio-ink"
                      : "text-studio-border-strong"
                  }`}
                />
              ))}
            </div>
            <div className="text-xs text-studio-ink-muted">
              Based on {reviewCount || reviews.length} customer reviews
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span>{showForm ? "Cancel" : "Write a Review"}</span>
        </Button>
      </div>

      {/* Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-lg bg-white border border-studio-border-strong p-6 space-y-4 animate-fade-in"
        >
          <h4 className="font-mono text-xs font-semibold text-studio-ink uppercase tracking-wider">
            New Review
          </h4>

          <div className="space-y-1.5">
            <label className="text-xs text-studio-ink-secondary">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setNewRating(star)}
                  className="p-1"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= newRating
                        ? "text-studio-ink fill-studio-ink"
                        : "text-studio-border-strong"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-studio-ink-secondary">Headline (optional)</label>
            <input
              type="text"
              placeholder="e.g. Solid build quality and all-day battery"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-studio-ink-secondary">Review</label>
            <textarea
              rows={4}
              required
              placeholder="Share what stood out in daily use..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>

          {errorMsg && <p className="text-xs text-[#b93226]">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-[#1b6b46]">{successMsg}</p>}

          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={isSubmitting || !newComment.trim()}
          >
            {isSubmitting ? "Publishing..." : "Submit Review"}
          </Button>
        </form>
      )}

      {/* List */}
      <div className="divide-y divide-studio-border rounded-lg border border-studio-border bg-white">
        {reviews.length === 0 ? (
          <div className="py-10 text-center text-studio-ink-muted text-sm">
            No reviews yet. Be the first to share your experience.
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-studio-subtle border border-studio-border flex items-center justify-center font-mono text-xs font-semibold text-studio-ink">
                    {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : "C"}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-studio-ink flex items-center gap-2">
                      <span>{rev.user?.name || "Customer"}</span>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#1b6b46]">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-studio-ink-muted">
                      {formatDate(rev.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${
                        s <= rev.rating
                          ? "fill-studio-ink text-studio-ink"
                          : "text-studio-border-strong"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {rev.title && (
                <div className="text-sm font-semibold text-studio-ink">{rev.title}</div>
              )}
              <p className="text-sm text-studio-ink-secondary leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
