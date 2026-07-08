import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import ReviewSystemContract from "../contracts/ReviewSystem.js";

// Import after deployment
const REVIEW_SYSTEM_ADDRESS = import.meta.env.VITE_REVIEW_SYSTEM_ADDRESS || "";
const ReviewSystemABI = ReviewSystemContract.abi || [];

/**
 * Hook for submitting a review
 */
export const useSubmitReview = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "submitReview",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    submitReview: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for updating a review
 */
export const useUpdateReviewData = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "updateReview",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    updateReview: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for deleting a review
 */
export const useDeleteReview = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "deleteReview",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    deleteReview: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for marking a review as helpful
 */
export const useMarkReviewHelpful = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "markReviewHelpful",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    markHelpful: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for reporting a review
 */
export const useReportReview = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "reportReview",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    reportReview: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for getting all reviews for content
 */
export const useContentReviews = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getContentReviews",
    args: [contentId],
    enabled: !!contentId && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    reviews: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting verified reviews for content
 */
export const useVerifiedReviews = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getVerifiedReviews",
    args: [contentId],
    enabled: !!contentId && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    reviews: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting user's reviews
 */
export const useUserReviews = (userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getUserReviews",
    args: [userAddress],
    enabled: !!userAddress && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    reviews: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting creator's reviews
 */
export const useCreatorReviews = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getCreatorReviews",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    reviews: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting content rating summary
 */
export const useContentRating = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getContentRating",
    args: [contentId],
    enabled: !!contentId && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    rating: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting creator rating summary
 */
export const useCreatorRating = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getCreatorRating",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    rating: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting most helpful reviews
 */
export const useMostHelpfulReviews = (contentId, limit = 5) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "getMostHelpfulReviews",
    args: [contentId, limit],
    enabled: !!contentId && !!REVIEW_SYSTEM_ADDRESS,
  });

  return {
    reviews: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for checking if user has reviewed content
 */
export const useHasUserReviewed = (contentId, userAddress) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: REVIEW_SYSTEM_ADDRESS,
    abi: ReviewSystemABI,
    functionName: "hasUserReviewed",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress && !!REVIEW_SYSTEM_ADDRESS,
    watch: true,
  });

  return {
    hasReviewed: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Utility function to convert rating to stars (0-500 to 0-5)
 */
export const ratingToStars = (rating) => {
  // Handle BigInt conversion
  const ratingValue = typeof rating === "bigint" ? Number(rating) : rating || 0;
  return ratingValue / 100;
};

/**
 * Utility function to convert stars to rating (0-5 to 0-500)
 */
export const starsToRating = (stars) => {
  return Math.round((stars || 0) * 100);
};

/**
 * Utility function to get star display
 */
export const getStarDisplay = (rating) => {
  const stars = ratingToStars(rating);
  const fullStars = Math.floor(stars);
  const hasHalfStar = stars % 1 >= 0.5;

  return {
    full: fullStars,
    half: hasHalfStar,
    empty: 5 - fullStars - (hasHalfStar ? 1 : 0),
    value: stars.toFixed(2),
  };
};

/**
 * Utility function to get rating distribution percentages
 */
export const getRatingDistribution = (contentRating) => {
  if (!contentRating || contentRating.totalReviews === 0) {
    return {
      five: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0,
    };
  }

  const total = contentRating.totalReviews;
  return {
    five: ((contentRating.fiveStarCount || 0) / total) * 100,
    four: ((contentRating.fourStarCount || 0) / total) * 100,
    three: ((contentRating.threeStarCount || 0) / total) * 100,
    two: ((contentRating.twoStarCount || 0) / total) * 100,
    one: ((contentRating.oneStarCount || 0) / total) * 100,
  };
};

/**
 * Utility function to validate review text
 */
export const validateReviewText = (text) => {
  const MIN_LENGTH = 10;
  const MAX_LENGTH = 1000;

  if (!text || text.trim().length < MIN_LENGTH) {
    return {
      valid: false,
      error: `Review must be at least ${MIN_LENGTH} characters`,
    };
  }

  if (text.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `Review must be less than ${MAX_LENGTH} characters`,
    };
  }

  return { valid: true, error: null };
};

/**
 * Utility function to format review timestamp
 */
export const formatReviewDate = (timestamp) => {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString();
};

/**
 * Combined hook for review system operations
 */
export const useReviewSystem = () => {
  const submit = useSubmitReview();
  const update = useUpdateReviewData();
  const deleteReview = useDeleteReview();
  const markHelpful = useMarkReviewHelpful();
  const report = useReportReview();

  return {
    submit,
    update,
    deleteReview,
    markHelpful,
    report,
    contractAddress: REVIEW_SYSTEM_ADDRESS,
  };
};

// Aliases for backward compatibility
export const useReviewExists = useHasUserReviewed;
export const useUpdateReview = useUpdateReviewData;

export default {
  useSubmitReview,
  useUpdateReviewData,
  useDeleteReview,
  useMarkReviewHelpful,
  useReportReview,
  useContentReviews,
  useVerifiedReviews,
  useUserReviews,
  useCreatorReviews,
  useContentRating,
  useCreatorRating,
  useMostHelpfulReviews,
  useHasUserReviewed,
  useReviewSystem,
  ratingToStars,
  starsToRating,
  getStarDisplay,
  getRatingDistribution,
  validateReviewText,
  formatReviewDate,
};
