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
      setSuccessMsg("Your review has been successfully published!");
      setShowForm(false);
      setNewTitle("");
      setNewComment("");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit review. Please ensure you are logged in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Reviews Summary Header */}
      <div className="rounded-2xl bg-void-900 border border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-6">
          <div className="text-center md:text-left">
            <div className="text-4xl font-extrabold text-white font-mono">
              {rating > 0 ? rating.toFixed(1) : "5.0"}
            </div>
            <div className="flex text-amber-400 my-1 justify-center md:justify-start">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= Math.round(rating || 5)
                      ? "fill-current text-amber-400"
                      : "text-neutral-600"
                  }`}
                />
              ))}
            </div>
            <div className="text-xs text-neutral-400">
              Based on {reviewCount || reviews.length} verified customer reviews
            </div>
          </div>
        </div>

        <Button
          variant="glow"
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center space-x-2"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>{showForm ? "Cancel Review" : "Write a Review"}</span>
        </Button>
      </div>

      {/* Review Submission Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="rounded-2xl bg-void-850 border border-primary-500/30 p-6 space-y-4 animate-fade-in"
        >
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            Share Your Experience
          </h4>

          {/* Rating stars selector */}
          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Rating</label>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setNewRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= newRating
                        ? "text-amber-400 fill-current"
                        : "text-neutral-600"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Review Title (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Unbelievable performance and battery life"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-void-900 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-neutral-400">Your Feedback</label>
            <textarea
              rows={4}
              required
              placeholder="Detail what you love about the build quality, speed, or features..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full bg-void-900 border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
          {successMsg && (
            <p className="text-xs text-emerald-400">{successMsg}</p>
          )}

          <Button
            type="submit"
            variant="glow"
            size="sm"
            disabled={isSubmitting || !newComment.trim()}
          >
            {isSubmitting ? "Publishing..." : "Submit Review"}
          </Button>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="py-8 text-center text-neutral-500 text-sm">
            Be the first to review this product.
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-void-900 border border-white/5 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-full bg-primary-950/60 border border-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                    {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center space-x-2">
                      <span>{rev.user?.name || "Verified Customer"}</span>
                      {rev.isVerifiedPurchase && (
                        <span className="flex items-center text-[10px] text-emerald-400 font-normal">
                          <CheckCircle2 className="h-3 w-3 mr-0.5" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      {formatDate(rev.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${
                        s <= rev.rating ? "fill-current" : "text-neutral-700"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {rev.title && (
                <div className="text-xs font-bold text-white">{rev.title}</div>
              )}
              <p className="text-xs text-neutral-300 leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
