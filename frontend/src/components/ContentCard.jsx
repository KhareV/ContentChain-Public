import React, { useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  ShoppingCart,
  CheckCircle,
  Eye,
  AlertCircle,
  Sparkles,
  Music,
  Video,
  Image as ImageIcon,
  FileText,
  Box,
  Code,
  Palette,
  Layout,
  Folder,
  Star,
} from "lucide-react";
import {
  formatEther,
  formatAddress,
  getLicenseTypeName,
} from "../utils/formatters";
import { IPFS_GATEWAYS, CONTENT_CATEGORIES } from "../utils/constants";
import { useContentRating, getStarDisplay } from "../hooks/useReviewSystem";
import { useCombinedSalesDisplay } from "../hooks/useCombinedSales";

const ContentCard = ({
  content,
  onPurchase,
  isOwned = false,
  hasLicense = false,
  checkingLicense = false,
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [gatewayIndex, setGatewayIndex] = useState(0);

  // Fetch content rating
  const {
    rating: contentRating,
    isLoading: ratingLoading,
    isError: ratingError,
  } = useContentRating(content.id);

  // Get combined sales count from both contracts
  const displaySales = useCombinedSalesDisplay(content.id, content.totalSales);

  // Debug logging
  React.useEffect(() => {
    if (content.id === 1) {
      // Only log for first content to avoid spam
      console.log("ContentCard Debug:", {
        contentId: content.id,
        contentRating,
        ratingLoading,
        ratingError,
        hasReviews: contentRating?.totalReviews > 0,
      });
    }
  }, [contentRating, content.id, ratingLoading, ratingError]);

  // Get category from localStorage or default to 'other'
  const category =
    localStorage.getItem(`content_${content.id}_category`) ||
    content.category ||
    "other";
  const categoryData =
    CONTENT_CATEGORIES.find((cat) => cat.id === category) ||
    CONTENT_CATEGORIES.find((cat) => cat.id === "other");

  // Category icon mapping
  const categoryIcons = {
    music: Music,
    video: Video,
    images: ImageIcon,
    documents: FileText,
    "3d-models": Box,
    code: Code,
    art: Palette,
    templates: Layout,
    other: Folder,
  };

  const CategoryIcon = categoryIcons[category] || Folder;

  // 3D Tilt Effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [5, -5]);
  const rotateY = useTransform(x, [-100, 100], [-5, 5]);

  const licenseColors = {
    0: "bg-blue-500/20 text-blue-300 border-blue-500/30", // PERSONAL
    1: "bg-green-500/20 text-green-300 border-green-500/30", // COMMERCIAL
    2: "bg-purple-500/20 text-purple-300 border-purple-500/30", // EXCLUSIVE
  };

  const handlePurchase = () => {
    if (!isOwned && !hasLicense && content.isActive && onPurchase) {
      onPurchase(content);
    }
  };

  // Construct the IPFS URL with current gateway
  const imageUrl = content.ipfsHash
    ? `${IPFS_GATEWAYS[gatewayIndex]}${content.ipfsHash}`
    : null;

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handleImageError = () => {
    console.error(
      `Failed to load image from gateway ${gatewayIndex + 1}/${
        IPFS_GATEWAYS.length
      }:`,
      IPFS_GATEWAYS[gatewayIndex],
      content.ipfsHash
    );

    // Try next gateway
    if (gatewayIndex < IPFS_GATEWAYS.length - 1) {
      console.log(`Trying next gateway: ${IPFS_GATEWAYS[gatewayIndex + 1]}`);
      setGatewayIndex(gatewayIndex + 1);
      setImageLoading(true);
      setImageError(false);
    } else {
      // All gateways failed
      console.error("All IPFS gateways failed for:", content.ipfsHash);
      setImageLoading(false);
      setImageError(true);
    }
  };

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.05, y: -10 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: rotateX,
        rotateY: rotateY,
        transformStyle: "preserve-3d",
      }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="relative rounded-2xl overflow-hidden group cursor-pointer"
    >
      {/* Animated Gradient Border */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md -z-10"></div>

      {/* Main Card Container */}
      <div className="relative glass-card rounded-2xl overflow-hidden border-2 border-purple-500/20 group-hover:border-purple-500/60 transition-all duration-500 backdrop-blur-xl shadow-2xl">
        {/* Shine Effect */}
        <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none z-30"></motion.div>

        {/* Image Container */}
        <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
          {imageLoading && !imageError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-3"
              ></motion.div>
              <p className="text-purple-300 text-sm font-semibold animate-pulse">
                Loading...
              </p>
            </div>
          )}

          {!imageError && imageUrl ? (
            <motion.img
              src={imageUrl}
              alt={content.title}
              className="w-full h-full object-cover"
              onLoad={handleImageLoad}
              onError={handleImageError}
              style={{ display: imageLoading ? "none" : "block" }}
              whileHover={{ scale: 1.15 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800 p-4">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Eye className="w-20 h-20 text-gray-600 mb-3" />
              </motion.div>
              <p className="text-gray-500 text-sm font-bold mb-1">
                Preview Not Available
              </p>
              <p className="text-gray-600 text-xs text-center break-all px-4 mb-3">
                {content.ipfsHash?.substring(0, 24)}...
              </p>
              {content.ipfsHash && (
                <div className="flex gap-2">
                  <a
                    href={`https://ipfs.io/ipfs/${content.ipfsHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 glass-card text-purple-400 hover:text-purple-300 text-xs font-semibold rounded-lg border border-purple-500/30 hover:border-purple-500/60 transition-all"
                    onClick={(e) => e.stopPropagation()}
                  >
                    IPFS.io ↗
                  </a>
                  <a
                    href={`https://gateway.pinata.cloud/ipfs/${content.ipfsHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 glass-card text-purple-400 hover:text-purple-300 text-xs font-semibold rounded-lg border border-purple-500/30 hover:border-purple-500/60 transition-all"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Pinata ↗
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Enhanced Overlay with View Icon */}
          <motion.div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0, rotate: 0 }}
              whileHover={{ scale: 1.2, rotate: 360 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <Eye className="w-16 h-16 text-white drop-shadow-2xl" />
            </motion.div>
          </motion.div>

          {/* Enhanced License Badge */}
          <motion.div
            className="absolute top-4 right-4"
            whileHover={{ scale: 1.15, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div
              className={`relative px-4 py-2 rounded-full text-xs font-black border-2 ${
                licenseColors[content.licenseType]
              } backdrop-blur-md shadow-lg flex items-center gap-1.5`}
            >
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>{getLicenseTypeName(content.licenseType)}</span>
            </div>
          </motion.div>

          {/* Enhanced Owned Badge */}
          {isOwned && (
            <motion.div
              className="absolute top-4 left-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <div className="px-4 py-2 rounded-full text-xs font-black bg-green-500/30 text-green-300 border-2 border-green-500/50 backdrop-blur-md shadow-lg shadow-green-500/50 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Owned
              </div>
            </motion.div>
          )}

          {/* Purchased Badge (from ContentMarketplace or LicenseManager) */}
          {!isOwned && hasLicense && (
            <motion.div
              className="absolute top-4 left-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <div className="px-4 py-2 rounded-full text-xs font-black bg-blue-500/30 text-blue-300 border-2 border-blue-500/50 backdrop-blur-md shadow-lg shadow-blue-500/50 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Purchased
              </div>
            </motion.div>
          )}

          {/* Category Badge */}
          <motion.div
            className="absolute bottom-4 left-4"
            initial={{ scale: 0, x: -20 }}
            animate={{ scale: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 400, delay: 0.1 }}
            whileHover={{ scale: 1.1 }}
          >
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-bold ${categoryData?.bgColor} ${categoryData?.textColor} border-2 ${categoryData?.borderColor} backdrop-blur-md shadow-lg flex items-center gap-1.5`}
            >
              <CategoryIcon className="w-3 h-3" />
              <span>{categoryData?.name}</span>
            </div>
          </motion.div>

          {/* Enhanced Inactive Overlay */}
          {!content.isActive && (
            <motion.div
              className="absolute inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="px-6 py-3 bg-red-500/20 text-red-300 border-2 border-red-500/40 rounded-xl font-black text-lg shadow-2xl shadow-red-500/50 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Inactive
              </div>
            </motion.div>
          )}
        </div>

        {/* Enhanced Content Details */}
        <div className="p-6 relative z-10">
          {/* Top Border Gradient */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>

          {/* Title with Hover Effect */}
          <motion.h3
            className="text-xl font-black text-white mb-3 truncate group-hover:gradient-text transition-all duration-300"
            whileHover={{ x: 5 }}
          >
            {content.title}
          </motion.h3>

          {/* Creator Info with Glass Effect */}
          <div className="flex items-center justify-between mb-5 p-3 rounded-xl glass-dark border border-purple-500/10">
            <div className="text-sm">
              <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">
                Creator
              </span>
              <p className="font-mono text-purple-300 font-semibold mt-1">
                {formatAddress(content.creator)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">
                Sales
              </p>
              <motion.p
                className="text-lg font-black gradient-text mt-1"
                whileHover={{ scale: 1.15 }}
                title={`Includes purchases from both ContentMarketplace and LicenseManager`}
              >
                {displaySales}
              </motion.p>
            </div>
          </div>

          {/* Rating Display */}
          {contentRating && contentRating.totalReviews > 0 ? (
            <div className="flex items-center gap-2 mb-5 p-3 rounded-xl glass-dark border border-purple-500/10">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => {
                  const stars = getStarDisplay(contentRating.averageRating);
                  return (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < stars.full
                          ? "text-yellow-400 fill-yellow-400"
                          : i === stars.full && stars.half
                          ? "text-yellow-400 fill-yellow-400/50"
                          : "text-gray-600"
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-sm font-bold text-white">
                {getStarDisplay(contentRating.averageRating).value}
              </span>
              <span className="text-xs text-gray-400">
                ({contentRating.totalReviews?.toString() || "0"})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-5 p-3 rounded-xl glass-dark border border-purple-500/10">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-gray-600" />
                ))}
              </div>
              <span className="text-xs text-gray-400">No reviews yet</span>
            </div>
          )}

          {/* Price and Action */}
          <div className="flex items-center justify-between pt-5 border-t-2 border-purple-500/20">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">
                Price
              </p>
              <div className="flex items-baseline gap-2">
                <motion.p
                  className="text-3xl font-black text-white"
                  whileHover={{ scale: 1.1 }}
                >
                  {formatEther(content.price)}
                </motion.p>
                <span className="text-sm text-purple-300 font-bold">ETH</span>
              </div>
            </div>

            <motion.button
              whileHover={{
                scale: isOwned || hasLicense ? 1 : 1.1,
                y: isOwned || hasLicense ? 0 : -3,
              }}
              whileTap={{ scale: isOwned || hasLicense ? 1 : 0.95 }}
              onClick={handlePurchase}
              disabled={
                isOwned || hasLicense || !content.isActive || checkingLicense
              }
              className={`relative px-6 py-3 rounded-xl font-black flex items-center gap-2 transition-all duration-300 overflow-hidden ${
                isOwned
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white cursor-default shadow-lg shadow-blue-500/50"
                  : hasLicense
                  ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white cursor-default shadow-lg shadow-green-500/50"
                  : !content.isActive
                  ? "bg-gray-700/50 text-gray-500 cursor-not-allowed"
                  : checkingLicense
                  ? "bg-gray-700/50 text-gray-400 cursor-wait"
                  : "bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white shadow-xl hover:shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/80"
              }`}
              style={{
                backgroundSize:
                  isOwned || hasLicense || !content.isActive ? "100%" : "200%",
              }}
            >
              {isOwned ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Your Content
                </>
              ) : hasLicense ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Purchased
                </>
              ) : !content.isActive ? (
                <>
                  <AlertCircle className="w-4 h-4" />
                  Inactive
                </>
              ) : checkingLicense ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Checking...
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  Buy License
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ContentCard;
