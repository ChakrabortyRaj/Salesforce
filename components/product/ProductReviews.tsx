"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { StarIcon } from "../layout/Icons";


interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
  user: {
    name: string | null;
    email: string;
  };
}

interface ProductReviewsProps {
  productId: string;
  reviews: Review[];
  ratingBreakdown: Record<number, number>;
  averageRating: number;
  totalReviews: number;
}

export default function ProductReviews({
  productId,
  reviews,
  ratingBreakdown,
  averageRating,
  totalReviews,
}: ProductReviewsProps) {
  const router = useRouter();
  const { data: session } = useSession();

  // Review Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setSuccess(true);
        setComment("");
        setRating(5);
        router.refresh(); // Refresh page to get new server-side list
      } else {
        setError(result.error || "Failed to submit review");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-8">
      <h2 className="text-lg font-black text-gray-800 border-b border-gray-100 pb-3">
        Customer Reviews ({totalReviews})
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Rating Summary column */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <span className="text-4xl font-black text-gray-800">{averageRating.toFixed(1)}</span>
            <div className="space-y-1">
              <div className="flex items-center text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    className={`w-5 h-5 ${
                      star <= Math.round(averageRating) ? "text-amber-400" : "text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-500 font-semibold">Based on {totalReviews} reviews</p>
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = ratingBreakdown[stars] || 0;
              const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

              return (
                <div key={stars} className="flex items-center text-xs text-gray-600 space-x-2">
                  <span className="w-12 text-right font-bold">{stars} star</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-amber-400 h-2.5 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-left text-gray-400">({count})</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reviews List column */}
        <div className="md:col-span-2 space-y-6 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin">
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No reviews for this product yet. Be the first to share your thoughts!
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-gray-800">
                      {review.user?.name || "Verified Customer"}
                    </span>
                    <span className="text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= review.rating ? "text-amber-400" : "text-gray-200"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed italic">"{review.comment}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Submission Form */}
      <div className="border-t border-gray-100 pt-6">
        {session ? (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-xl bg-gray-50 p-5 rounded-2xl border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800">Write a Review</h3>

            {/* Stars selection */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-600 font-semibold mr-1">Your Rating:</span>
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-0.5 text-gray-200 hover:scale-110 transition-transform"
                  >
                    <StarIcon
                      className={`w-6 h-6 ${
                        star <= (hoverRating !== null ? hoverRating : rating)
                          ? "text-amber-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment block */}
            <div className="space-y-1">
              <textarea
                placeholder="Share details of your experience with this product (taste, freshness, value)..."
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full text-xs bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#007A33] placeholder-gray-400"
                required
              />
            </div>

            {error && <p className="text-xs font-bold text-red-600">{error}</p>}
            {success && <p className="text-xs font-bold text-green-700">Thank you! Your review was saved.</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-bold py-2.5 px-6 rounded-full transition-colors shadow-sm disabled:bg-gray-200 disabled:text-gray-400"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl text-center space-y-2">
            <p className="text-xs text-gray-600 font-semibold">
              Please sign in to write a product review and share your feedback.
            </p>
            <Link
              href="/login"
              className="inline-block px-5 py-2 bg-white border border-gray-200 text-gray-700 hover:text-[#007A33] rounded-full text-xs font-bold transition-all shadow-sm"
            >
              Sign In to Review
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
