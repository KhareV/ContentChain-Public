/**
 * Enhanced Contracts Integration Utilities
 * Central hub for all enhanced contract interactions
 */

// Contract addresses (update after deployment)
export const getContractAddresses = () => {
  try {
    const deployment = require("../contracts/enhanced-contracts.js");
    return deployment.CONTRACT_ADDRESSES;
  } catch (e) {
    console.warn("Enhanced contracts not deployed yet");
    return {
      ContentNFT: process.env.VITE_CONTENT_NFT_ADDRESS || "",
      LicenseManager: process.env.VITE_LICENSE_MANAGER_ADDRESS || "",
      ContentVerification: process.env.VITE_CONTENT_VERIFICATION_ADDRESS || "",
      UserProfile: process.env.VITE_USER_PROFILE_ADDRESS || "",
      ReviewSystem: process.env.VITE_REVIEW_SYSTEM_ADDRESS || "",
    };
  }
};

/**
 * Workflow: Upload Content with Full Integration
 *
 * This function demonstrates the complete flow for uploading content
 * using all enhanced contracts
 */
export const uploadContentWorkflow = async ({
  // Content data
  contentFile,
  metadata,
  title,
  description,
  category,

  // Pricing
  perpetualPrice,
  oneMonthPrice,
  threeMonthPrice,
  sixMonthPrice,
  oneYearPrice,

  // Royalty
  royaltyPercentage = 250, // 2.5%

  // Hooks (passed from component)
  uploadToPinata,
  mintContent,
  registerContent,
  registerLicense,

  // User address
  creatorAddress,
}) => {
  try {
    // Step 1: Upload to IPFS via Pinata
    const contentHash = await uploadToPinata(contentFile);
    const metadataURI = await uploadToPinata(JSON.stringify(metadata));

    // Step 2: Mint NFT
    const mintTx = await mintContent({
      args: [
        contentHash,
        metadataURI,
        perpetualPrice,
        category,
        royaltyPercentage,
      ],
    });

    const mintReceipt = await mintTx.wait();
    const tokenId = mintReceipt.events?.find((e) => e.event === "ContentMinted")
      ?.args?.tokenId;

    // Step 3: Register for verification
    await registerContent({
      args: [tokenId, creatorAddress, contentHash, category],
    });

    // Step 4: Register license pricing
    await registerLicense({
      args: [
        tokenId,
        creatorAddress,
        perpetualPrice,
        oneMonthPrice,
        threeMonthPrice,
        sixMonthPrice,
        oneYearPrice,
      ],
    });

    return {
      success: true,
      tokenId,
      contentHash,
      metadataURI,
    };
  } catch (error) {
    console.error("Upload workflow error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Workflow: Purchase License with Full Integration
 */
export const purchaseLicenseWorkflow = async ({
  contentId,
  duration,
  price,

  // Hooks
  purchaseLicense,
  updateConsumerStats,
  updateCreatorStats,

  // Addresses
  buyerAddress,
  creatorAddress,
}) => {
  try {
    // Step 1: Purchase license
    const tx = await purchaseLicense({
      args: [contentId, duration],
      value: price,
    });

    await tx.wait();

    // Step 2: Update stats (these are called automatically by contracts)
    // But we can trigger UI updates
    await updateConsumerStats?.refetch();
    await updateCreatorStats?.refetch();

    return {
      success: true,
      contentId,
      duration,
    };
  } catch (error) {
    console.error("Purchase workflow error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Workflow: Submit Review with Verification
 */
export const submitReviewWorkflow = async ({
  contentId,
  creatorAddress,
  rating,
  reviewText,

  // Hooks
  hasLicense,
  submitReview,
  updateCreatorRating,
  updateProfile,
}) => {
  try {
    // Step 1: Verify user has license
    const isVerified = await hasLicense();

    // Step 2: Submit review
    const tx = await submitReview({
      args: [contentId, creatorAddress, rating, reviewText, isVerified],
    });

    await tx.wait();

    // Step 3: Trigger rating updates
    await updateCreatorRating?.refetch();
    await updateProfile?.refetch();

    return {
      success: true,
      contentId,
      rating,
    };
  } catch (error) {
    console.error("Review workflow error:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Helper: Check if content upload is ready
 */
export const checkUploadReadiness = ({
  profile,
  walletConnected,
  contentFile,
  metadata,
}) => {
  const errors = [];

  if (!walletConnected) {
    errors.push("Please connect your wallet");
  }

  if (!profile?.exists) {
    errors.push("Please create a profile first");
  }

  if (!contentFile) {
    errors.push("Please select a content file");
  }

  if (!metadata?.title || metadata.title.trim().length === 0) {
    errors.push("Please provide a title");
  }

  if (!metadata?.description || metadata.description.trim().length < 10) {
    errors.push("Please provide a description (min 10 characters)");
  }

  return {
    ready: errors.length === 0,
    errors,
  };
};

/**
 * Helper: Format license expiration
 */
export const formatLicenseExpiration = (license) => {
  if (!license) return "N/A";

  if (license.duration === 0) {
    // PERPETUAL
    return "Never expires";
  }

  const expirationDate = new Date(license.expirationDate * 1000);
  const now = new Date();

  if (expirationDate < now) {
    return "Expired";
  }

  const daysLeft = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));

  if (daysLeft === 0) return "Expires today";
  if (daysLeft === 1) return "Expires tomorrow";
  if (daysLeft <= 7) return `Expires in ${daysLeft} days`;
  if (daysLeft <= 30) return `Expires in ${Math.ceil(daysLeft / 7)} weeks`;

  return `Expires ${expirationDate.toLocaleDateString()}`;
};

/**
 * Helper: Calculate renewal price with discount
 */
export const calculateRenewalPrice = (originalPrice, renewalCount) => {
  // Offer discount for loyal customers
  const discountRate = Math.min(renewalCount * 5, 25); // Max 25% discount
  return originalPrice * (1 - discountRate / 100);
};

/**
 * Helper: Get content verification badge
 */
export const getVerificationBadgeComponent = (verificationLevel) => {
  const badges = {
    0: null, // UNVERIFIED
    1: { icon: "🔹", text: "Basic", color: "blue" },
    2: { icon: "✅", text: "Verified", color: "green" },
    3: { icon: "⭐", text: "Premium", color: "gold" },
  };

  return badges[verificationLevel] || null;
};

/**
 * Helper: Format creator stats for display
 */
export const formatCreatorStats = (stats) => {
  if (!stats) return null;

  return {
    totalContent: stats.totalContent?.toString() || "0",
    totalSales: stats.totalSales?.toString() || "0",
    totalEarnings: stats.totalEarnings?.toString() || "0",
    totalLicenses: stats.totalLicensesSold?.toString() || "0",
    followers: stats.followerCount?.toString() || "0",
    reputation: stats.reputationScore?.toString() || "500",
    averageRating: (stats.averageRating / 100).toFixed(2) || "0.00",
    totalReviews: stats.totalReviews?.toString() || "0",
  };
};

/**
 * Helper: Format consumer stats for display
 */
export const formatConsumerStats = (stats) => {
  if (!stats) return null;

  return {
    totalPurchases: stats.totalPurchases?.toString() || "0",
    totalSpent: stats.totalSpent?.toString() || "0",
    activeLicenses: stats.activeLicenses?.toString() || "0",
    following: stats.followingCount?.toString() || "0",
  };
};

/**
 * Helper: Validate pricing inputs
 */
export const validatePricing = (pricing) => {
  const errors = [];

  if (!pricing.perpetualPrice || pricing.perpetualPrice <= 0) {
    errors.push("Perpetual price must be greater than 0");
  }

  // Ensure shorter durations are cheaper than longer ones
  if (pricing.oneMonthPrice >= pricing.perpetualPrice) {
    errors.push("1-month price should be less than perpetual price");
  }

  if (pricing.threeMonthPrice >= pricing.perpetualPrice) {
    errors.push("3-month price should be less than perpetual price");
  }

  // Logical pricing progression
  if (
    pricing.oneMonthPrice &&
    pricing.threeMonthPrice &&
    pricing.threeMonthPrice >= pricing.oneMonthPrice * 3
  ) {
    errors.push("3-month price should offer a discount compared to 3x 1-month");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Helper: Get recommended pricing tiers
 */
export const getRecommendedPricing = (perpetualPrice) => {
  return {
    perpetual: perpetualPrice,
    oneMonth: Math.floor(perpetualPrice * 0.15), // 15% of perpetual
    threeMonth: Math.floor(perpetualPrice * 0.35), // 35% of perpetual
    sixMonth: Math.floor(perpetualPrice * 0.6), // 60% of perpetual
    oneYear: Math.floor(perpetualPrice * 0.9), // 90% of perpetual
  };
};

/**
 * Helper: Check if user can review content
 */
export const canUserReview = (
  contentId,
  userAddress,
  creatorAddress,
  hasLicense,
  hasReviewed
) => {
  const checks = {
    notCreator: userAddress !== creatorAddress,
    hasLicense: hasLicense,
    notReviewed: !hasReviewed,
  };

  const canReview =
    checks.notCreator && checks.hasLicense && checks.notReviewed;

  const reasons = [];
  if (!checks.notCreator) reasons.push("You cannot review your own content");
  if (!checks.hasLicense) reasons.push("You must own a license to review");
  if (!checks.notReviewed)
    reasons.push("You have already reviewed this content");

  return {
    canReview,
    checks,
    reasons,
  };
};

/**
 * Helper: Sort reviews by helpfulness
 */
export const sortReviewsByHelpfulness = (reviews) => {
  if (!reviews) return [];

  return [...reviews].sort((a, b) => {
    // Verified reviews first
    if (a.isVerified && !b.isVerified) return -1;
    if (!a.isVerified && b.isVerified) return 1;

    // Then by helpful count
    return (b.helpfulCount || 0) - (a.helpfulCount || 0);
  });
};

/**
 * Helper: Get content categories
 */
export const CONTENT_CATEGORIES = [
  "Art",
  "Music",
  "Video",
  "Photography",
  "Writing",
  "Code",
  "3D Models",
  "Templates",
  "Educational",
  "Other",
];

/**
 * Helper: Get license duration options
 */
export const LICENSE_DURATION_OPTIONS = [
  { value: 0, label: "Perpetual (Lifetime)", description: "Never expires" },
  { value: 1, label: "1 Month", description: "30 days access" },
  { value: 2, label: "3 Months", description: "90 days access" },
  { value: 3, label: "6 Months", description: "180 days access" },
  { value: 4, label: "1 Year", description: "365 days access" },
];

export default {
  getContractAddresses,
  uploadContentWorkflow,
  purchaseLicenseWorkflow,
  submitReviewWorkflow,
  checkUploadReadiness,
  formatLicenseExpiration,
  calculateRenewalPrice,
  getVerificationBadgeComponent,
  formatCreatorStats,
  formatConsumerStats,
  validatePricing,
  getRecommendedPricing,
  canUserReview,
  sortReviewsByHelpfulness,
  CONTENT_CATEGORIES,
  LICENSE_DURATION_OPTIONS,
};
