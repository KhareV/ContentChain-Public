import React, { useState, useMemo } from "react";
import { useAccount, useContractRead } from "wagmi";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ethers } from "ethers";

// Hooks
import {
  useContentReviews,
  useUserReviews,
  useSubmitReview,
  useMarkReviewHelpful,
  useContentRating,
  useReviewExists,
  ratingToStars,
  getStarDisplay,
} from "../hooks/useReviewSystem";
import { useNotificationStore } from "../hooks/useNotificationStore";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

const StarRating = ({
  rating,
  size = "text-2xl",
  editable = false,
  onChange,
}) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${size} ${
            star <= rating ? "text-yellow-400" : "text-gray-600"
          } ${editable ? "cursor-pointer hover:scale-110 transition" : ""}`}
          onClick={() => editable && onChange && onChange(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const ReviewCard = ({ review, onHelpful }) => {
  const { address } = useAccount();
  const [expanded, setExpanded] = useState(false);

  const reviewText = review.review || "";
  const isLongReview = reviewText.length > 200;

  // Convert BigInt values to regular numbers for display
  const timestamp =
    typeof review.timestamp === "bigint"
      ? Number(review.timestamp)
      : review.timestamp;
  const rating =
    typeof review.rating === "bigint" ? Number(review.rating) : review.rating;
  const helpfulCount =
    typeof review.helpfulCount === "bigint"
      ? Number(review.helpfulCount)
      : review.helpfulCount || 0;

  // Convert rating from 0-500 scale to 1-5 scale
  const displayRating = Math.round(rating / 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800/50 rounded-lg p-6 space-y-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center font-bold">
            {review.reviewer?.slice(2, 4).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold">
              {review.reviewer?.slice(0, 6)}...{review.reviewer?.slice(-4)}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <StarRating rating={displayRating} size="text-sm" />
              {review.verifiedPurchase && (
                <span className="bg-green-900/30 text-green-400 text-xs px-2 py-0.5 rounded">
                  ✓ Verified Purchase
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500">
          {new Date(timestamp * 1000).toLocaleDateString()}
        </p>
      </div>

      {/* Review Text */}
      <div>
        <p className="text-gray-300">
          {expanded || !isLongReview
            ? reviewText
            : `${reviewText.slice(0, 200)}...`}
        </p>
        {isLongReview && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-purple-400 text-sm mt-2 hover:underline"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <button
          onClick={() => onHelpful(review.reviewId)}
          disabled={review.reviewer === address}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-purple-400 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="text-lg">👍</span>
          <span>Helpful ({helpfulCount})</span>
        </button>

        {review.creatorResponse && (
          <span className="text-xs text-blue-400">Creator responded</span>
        )}
      </div>

      {/* Creator Response */}
      {review.creatorResponse && (
        <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 ml-8">
          <p className="text-sm text-blue-300 font-semibold mb-2">
            Creator Response:
          </p>
          <p className="text-sm">{review.creatorResponse}</p>
        </div>
      )}
    </motion.div>
  );
};

const WriteReviewModal = ({ contentId, onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert("Please select a rating");
      return;
    }
    if (reviewText.trim().length < 10) {
      alert("Review must be at least 10 characters");
      return;
    }

    setIsSubmitting(true);
    await onSubmit(rating, reviewText);
    setIsSubmitting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-xl p-6 max-w-2xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-4">Write a Review</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Your Rating *
            </label>
            <StarRating
              rating={rating}
              size="text-4xl"
              editable
              onChange={setRating}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Your Review * (Min. 10 characters)
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your experience with this content..."
              rows={6}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {reviewText.length} characters
            </p>
          </div>

          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
            <p className="text-blue-300 text-sm">
              💡 <strong>Tip:</strong> Helpful reviews include specific details
              about quality, value, and your experience!
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={
                isSubmitting || rating === 0 || reviewText.trim().length < 10
              }
              className="flex-1 bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Reviews = () => {
  const { contentId } = useParams();
  const { address } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const [activeTab, setActiveTab] = useState("all"); // all, myReviews
  const [sortBy, setSortBy] = useState("recent"); // recent, helpful, rating
  const [filterRating, setFilterRating] = useState(0); // 0 = all, 1-5 = specific
  const [showWriteModal, setShowWriteModal] = useState(false);

  // Hooks
  const { reviews: allReviews, isLoading: loadingReviews } = useContentReviews(
    contentId ? parseInt(contentId) : null
  );
  const { reviews: myReviews } = useUserReviews(address);
  const { rating: ratingData, isLoading: ratingLoading } = useContentRating(
    contentId ? parseInt(contentId) : null
  );

  // Check if user has license from ContentMarketplace
  const { data: hasMarketplaceLicense, refetch: refetchLicense } =
    useContractRead({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: "hasLicense",
      args: [contentId, address],
      enabled: !!contentId && !!address,
      watch: true,
    });

  // Check if user has license from LicenseManager
  const { data: hasLicenseManagerLicense } = useContractRead({
    address: import.meta.env.VITE_LICENSE_MANAGER_ADDRESS,
    abi: [
      {
        inputs: [
          { internalType: "uint256", name: "_contentId", type: "uint256" },
          { internalType: "address", name: "_user", type: "address" },
        ],
        name: "hasActiveLicense",
        outputs: [{ internalType: "bool", name: "", type: "bool" }],
        stateMutability: "view",
        type: "function",
      },
    ],
    functionName: "hasActiveLicense",
    args: [contentId, address],
    enabled:
      !!contentId &&
      !!address &&
      !!import.meta.env.VITE_LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  // User has license if they have one from either contract
  const hasLicense = hasMarketplaceLicense || hasLicenseManagerLicense;

  // Get content details to retrieve creator address
  const { data: contentData } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getContent",
    args: [contentId],
    enabled: !!contentId,
    watch: true,
  });

  const { exists: hasReviewed } = useReviewExists(
    contentId ? parseInt(contentId) : null,
    address
  );
  const { submitReview, isLoading: submitting } = useSubmitReview();
  const { markHelpful, isLoading: marking } = useMarkReviewHelpful();

  // Extract rating data safely
  const contentRating = ratingData?.averageRating || 0;
  const totalReviews = ratingData?.totalReviews?.toString() || "0";

  // Filter and sort reviews
  const displayReviews = useMemo(() => {
    // Ensure we have arrays to work with
    const allReviewsArray = Array.isArray(allReviews) ? allReviews : [];
    const myReviewsArray = Array.isArray(myReviews) ? myReviews : [];

    let filtered = activeTab === "all" ? allReviewsArray : myReviewsArray;

    // Filter by rating
    if (filterRating > 0) {
      filtered = filtered.filter((r) => r.rating === filterRating);
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "recent") {
        const aTime =
          typeof a.timestamp === "bigint" ? Number(a.timestamp) : a.timestamp;
        const bTime =
          typeof b.timestamp === "bigint" ? Number(b.timestamp) : b.timestamp;
        return bTime - aTime;
      } else if (sortBy === "helpful") {
        const aCount =
          typeof a.helpfulCount === "bigint"
            ? Number(a.helpfulCount)
            : a.helpfulCount || 0;
        const bCount =
          typeof b.helpfulCount === "bigint"
            ? Number(b.helpfulCount)
            : b.helpfulCount || 0;
        return bCount - aCount;
      } else if (sortBy === "rating") {
        const aRating =
          typeof a.rating === "bigint" ? Number(a.rating) : a.rating;
        const bRating =
          typeof b.rating === "bigint" ? Number(b.rating) : b.rating;
        return bRating - aRating;
      }
      return 0;
    });

    return sorted;
  }, [allReviews, myReviews, activeTab, filterRating, sortBy]);

  const handleSubmitReview = async (rating, reviewText) => {
    try {
      if (!contentData || !contentData.creator) {
        addNotification("Content data not loaded", "error");
        return;
      }

      // Convert rating (1-5 stars) to blockchain scale (0-500)
      const ratingOnChain = rating * 100;

      await submitReview({
        args: [
          parseInt(contentId), // _contentId
          contentData.creator, // _creator
          ratingOnChain, // _rating (0-500 scale)
          reviewText, // _reviewText
          hasLicense || false, // _hasLicense
        ],
      });
      addNotification("Review submitted successfully!", "success");
      setShowWriteModal(false);
      refetchLicense(); // Refresh license status
    } catch (error) {
      console.error("Submit review error:", error);
      addNotification(error.message || "Failed to submit review", "error");
    }
  };

  const handleMarkHelpful = async (reviewId) => {
    try {
      await markHelpful({
        args: [parseInt(contentId), reviewId],
      });
      addNotification("Marked as helpful!", "success");
    } catch (error) {
      console.error("Mark helpful error:", error);
      addNotification(error.message || "Failed to mark as helpful", "error");
    }
  };

  if (!contentId) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">No Content Selected</h2>
        <p className="text-gray-400 mb-6">
          Please select content to view reviews
        </p>
        <Link
          to="/marketplace"
          className="inline-block bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg transition"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
          Content Reviews
        </h1>
        <p className="text-gray-400">Read and write reviews for this content</p>
      </div>

      {/* Overall Rating */}
      <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-xl p-8 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <span className="text-6xl font-bold">
                {ratingToStars(contentRating).toFixed(1)}
              </span>
              <div>
                <StarRating
                  rating={Math.round(ratingToStars(contentRating))}
                  size="text-3xl"
                />
                <p className="text-gray-400 mt-1">{totalReviews} reviews</p>
              </div>
            </div>
          </div>

          {address && hasLicense && !hasReviewed && (
            <button
              onClick={() => setShowWriteModal(true)}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition"
            >
              Write a Review
            </button>
          )}
        </div>

        {address && !hasLicense && (
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 mt-4">
            <p className="text-yellow-300 text-sm">
              ⚠️ You need to purchase a license to write a review
            </p>
          </div>
        )}

        {address && hasReviewed && (
          <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mt-4">
            <p className="text-green-300 text-sm">
              ✓ You've already reviewed this content
            </p>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === "all"
                ? "bg-purple-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            All Reviews
          </button>
          {address && (
            <button
              onClick={() => setActiveTab("myReviews")}
              className={`px-4 py-2 rounded-lg transition ${
                activeTab === "myReviews"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              My Reviews
            </button>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
        >
          <option value="recent">Most Recent</option>
          <option value="helpful">Most Helpful</option>
          <option value="rating">Highest Rating</option>
        </select>

        <select
          value={filterRating}
          onChange={(e) => setFilterRating(parseInt(e.target.value))}
          className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
        >
          <option value={0}>All Ratings</option>
          <option value={5}>5 Stars</option>
          <option value={4}>4 Stars</option>
          <option value={3}>3 Stars</option>
          <option value={2}>2 Stars</option>
          <option value={1}>1 Star</option>
        </select>
      </div>

      {/* Reviews List */}
      {loadingReviews ? (
        <div className="text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading reviews...</p>
        </div>
      ) : displayReviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-800/30 rounded-lg">
          <p className="text-2xl mb-2">📝</p>
          <p className="text-gray-400">
            No reviews yet. Be the first to review!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayReviews.map((review, index) => (
            <ReviewCard
              key={`${review.reviewId}-${index}`}
              review={review}
              onHelpful={handleMarkHelpful}
            />
          ))}
        </div>
      )}

      {/* Write Review Modal */}
      {showWriteModal && (
        <WriteReviewModal
          contentId={contentId}
          onClose={() => setShowWriteModal(false)}
          onSubmit={handleSubmitReview}
        />
      )}
    </motion.div>
  );
};

export default Reviews;
