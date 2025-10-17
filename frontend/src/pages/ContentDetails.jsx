import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Download,
  ShoppingCart,
  CheckCircle,
  ArrowLeft,
  ExternalLink,
  Calendar,
  DollarSign,
  TrendingUp,
  User,
  Loader,
  Shield,
  Eye,
  Copy,
  Check,
  Star,
  MessageSquare,
} from "lucide-react";
import {
  useAccount,
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import {
  formatEther,
  formatAddress,
  getLicenseTypeName,
} from "../utils/formatters";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { IPFS_GATEWAYS, LICENSE_TYPES } from "../utils/constants";
import { useContentRating, getStarDisplay } from "../hooks/useReviewSystem";

const ContentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const [copied, setCopied] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState(0);

  // Fetch content details
  const {
    data: content,
    isLoading: contentLoading,
    isError: contentError,
    refetch,
  } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getContent",
    args: [id],
    enabled: !!id,
    watch: true,
  });

  // Check if user has license
  const { data: hasLicense, refetch: refetchLicense } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "hasLicense",
    args: [id, address],
    enabled: !!id && !!address,
    watch: true,
  });

  // Fetch content rating
  const { rating: contentRating, isLoading: ratingLoading } =
    useContentRating(id);

  // Purchase license
  const { write: purchaseLicense, data: purchaseData } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "purchaseLicense",
  });

  const { isLoading: isPurchasing, isSuccess: purchaseSuccess } =
    useWaitForTransaction({
      hash: purchaseData?.hash,
      onSuccess: () => {
        refetch();
        refetchLicense();
      },
    });

  useEffect(() => {
    if (purchaseSuccess) {
      alert("License purchased successfully!");
    }
  }, [purchaseSuccess]);

  const handlePurchase = () => {
    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }

    if (isCreator) {
      alert("You cannot purchase your own content");
      return;
    }

    if (content && content.price) {
      purchaseLicense?.({
        args: [id],
        value: content.price,
      });
    }
  };

  const handleDownload = () => {
    if (!hasLicense) {
      alert("You need to purchase a license first");
      return;
    }
    const url = `${IPFS_GATEWAYS[selectedGateway]}${content.ipfsHash}`;
    window.open(url, "_blank");
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (contentLoading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-20 h-20 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-6"
        />
        <p className="text-purple-300 text-lg font-semibold">
          Loading content details...
        </p>
      </div>
    );
  }

  if (contentError || !content) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Content Not Found
          </h2>
          <p className="text-gray-400 mb-8">
            The content you're looking for doesn't exist
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/marketplace")}
            className="btn-primary"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Marketplace
          </motion.button>
        </div>
      </div>
    );
  }

  const isCreator =
    address && content.creator?.toLowerCase() === address.toLowerCase();
  const licenseInfo = LICENSE_TYPES[content.licenseType];
  const createdDate = new Date(Number(content.createdAt) * 1000);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="container mx-auto relative z-10 max-w-7xl">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="mb-8 px-6 py-3 glass-card rounded-xl border border-purple-500/30 hover:border-purple-500/60 transition-all flex items-center gap-2 text-white font-bold"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Image and Preview */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Main Image */}
            <div className="glass-card rounded-2xl overflow-hidden border-2 border-purple-500/30 shadow-2xl mb-6">
              <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900">
                <img
                  src={`${IPFS_GATEWAYS[selectedGateway]}${content.ipfsHash}`}
                  alt={content.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/800x450?text=Content+Preview";
                  }}
                />
                {hasLicense && (
                  <div className="absolute top-4 right-4 px-4 py-2 bg-green-500/90 text-white rounded-full font-bold flex items-center gap-2 shadow-lg">
                    <CheckCircle className="w-5 h-5" />
                    You Own This
                  </div>
                )}
                {!content.isActive && (
                  <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="px-6 py-3 bg-red-500/20 text-red-300 border-2 border-red-500/40 rounded-xl font-bold text-lg">
                      Content Inactive
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gateway Selector */}
            <div className="glass-card rounded-xl p-4 border border-purple-500/20 mb-6">
              <p className="text-sm text-gray-400 mb-3 font-semibold">
                IPFS Gateway:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {IPFS_GATEWAYS.map((gateway, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedGateway(index)}
                    className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                      selectedGateway === index
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                        : "glass-dark text-gray-400 hover:text-white"
                    }`}
                  >
                    {gateway.includes("ipfs.io")
                      ? "IPFS.io"
                      : gateway.includes("cloudflare")
                      ? "Cloudflare"
                      : gateway.includes("dweb")
                      ? "Dweb"
                      : "Pinata"}
                  </button>
                ))}
              </div>
            </div>

            {/* IPFS Hash */}
            <div className="glass-card rounded-xl p-4 border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-400 font-semibold">
                  IPFS Hash:
                </p>
                <button
                  onClick={() => copyToClipboard(content.ipfsHash)}
                  className="text-purple-400 hover:text-purple-300 transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-white font-mono text-sm break-all bg-black/30 p-3 rounded-lg">
                {content.ipfsHash}
              </p>
            </div>
          </motion.div>

          {/* Right Column - Details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            {/* Title and License Badge */}
            <div className="mb-6">
              <h1 className="text-4xl font-black text-white mb-4">
                {content.title}
              </h1>
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${licenseInfo?.bgColor} ${licenseInfo?.textColor} border-2 ${licenseInfo?.borderColor} font-bold`}
              >
                <Shield className="w-5 h-5" />
                {licenseInfo?.label}
              </div>
            </div>

            {/* License Description */}
            <div className="glass-card rounded-xl p-6 border border-purple-500/20 mb-6">
              <h3 className="text-lg font-bold text-white mb-2">
                License Terms
              </h3>
              <p className="text-gray-300">{licenseInfo?.description}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="glass-card rounded-xl p-4 border border-purple-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <span className="text-sm text-gray-400 font-semibold">
                    Price
                  </span>
                </div>
                <p className="text-2xl font-black text-white">
                  {formatEther(content.price)} ETH
                </p>
              </div>

              <div className="glass-card rounded-xl p-4 border border-purple-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                  <span className="text-sm text-gray-400 font-semibold">
                    Total Sales
                  </span>
                </div>
                <p className="text-2xl font-black text-white">
                  {content.totalSales.toString()}
                </p>
              </div>

              <div className="glass-card rounded-xl p-4 border border-purple-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-5 h-5 text-purple-400" />
                  <span className="text-sm text-gray-400 font-semibold">
                    Created
                  </span>
                </div>
                <p className="text-sm font-bold text-white">
                  {createdDate.toLocaleDateString()}
                </p>
              </div>

              <div className="glass-card rounded-xl p-4 border border-purple-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <User className="w-5 h-5 text-pink-400" />
                  <span className="text-sm text-gray-400 font-semibold">
                    Creator
                  </span>
                </div>
                <p className="text-sm font-mono font-bold text-white">
                  {formatAddress(content.creator)}
                </p>
              </div>
            </div>

            {/* Ratings and Reviews Section */}
            {!ratingLoading && contentRating && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card rounded-xl p-6 border border-purple-500/20 mb-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-purple-400" />
                    Reviews & Ratings
                  </h3>
                  <button
                    onClick={() => navigate(`/reviews/${id}`)}
                    className="text-sm text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1"
                  >
                    View All
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-6">
                  {/* Average Rating */}
                  <div className="flex flex-col items-center">
                    <div className="text-4xl font-black text-white mb-1">
                      {getStarDisplay(contentRating.averageRating).value}
                    </div>
                    <div className="flex gap-1 mb-2">
                      {[...Array(5)].map((_, i) => {
                        const stars = getStarDisplay(
                          contentRating.averageRating
                        );
                        return (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${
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
                    <p className="text-sm text-gray-400">
                      {contentRating.totalReviews?.toString() || "0"} reviews
                    </p>
                  </div>

                  {/* Rating Distribution */}
                  <div className="flex-1">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const countKey = `${
                        ["one", "two", "three", "four", "five"][stars - 1]
                      }StarCount`;
                      const count = contentRating[countKey]?.toString() || "0";
                      const percentage =
                        contentRating.totalReviews > 0
                          ? (parseInt(count) /
                              parseInt(
                                contentRating.totalReviews?.toString() || "1"
                              )) *
                            100
                          : 0;
                      return (
                        <div
                          key={stars}
                          className="flex items-center gap-2 mb-1"
                        >
                          <span className="text-xs text-gray-400 w-8">
                            {stars}★
                          </span>
                          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8 text-right">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4">
              {hasLicense ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDownload}
                  className="w-full px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl shadow-green-500/50"
                >
                  <Download className="w-6 h-6" />
                  Download Content
                </motion.button>
              ) : isCreator ? (
                <div className="w-full px-8 py-4 bg-blue-600/50 text-white rounded-xl font-black text-lg flex items-center justify-center gap-3 cursor-not-allowed">
                  <Eye className="w-6 h-6" />
                  Your Content
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: content.isActive ? 1.02 : 1 }}
                  whileTap={{ scale: content.isActive ? 0.98 : 1 }}
                  onClick={handlePurchase}
                  disabled={!content.isActive || isPurchasing}
                  className={`w-full px-8 py-4 rounded-xl font-black text-lg flex items-center justify-center gap-3 shadow-xl ${
                    content.isActive && !isPurchasing
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-2xl shadow-purple-500/50"
                      : "bg-gray-600/50 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isPurchasing ? (
                    <>
                      <Loader className="w-6 h-6 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-6 h-6" />
                      Purchase License
                    </>
                  )}
                </motion.button>
              )}

              {/* Write Review Button (for licensed users) */}
              {hasLicense && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/reviews/${id}`)}
                  className="w-full px-6 py-3 glass-card hover:glass text-center text-purple-400 hover:text-purple-300 rounded-xl font-bold flex items-center justify-center gap-2 border border-purple-500/30 hover:border-purple-500/60 transition-all"
                >
                  <Star className="w-5 h-5" />
                  Write a Review
                </motion.button>
              )}

              {/* External Links */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`${IPFS_GATEWAYS[0]}${content.ipfsHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 glass-card hover:glass text-center text-purple-400 hover:text-purple-300 rounded-xl font-bold flex items-center justify-center gap-2 border border-purple-500/30 hover:border-purple-500/60 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on IPFS
                </a>
                <a
                  href={`${IPFS_GATEWAYS[3]}${content.metadataHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 glass-card hover:glass text-center text-purple-400 hover:text-purple-300 rounded-xl font-bold flex items-center justify-center gap-2 border border-purple-500/30 hover:border-purple-500/60 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  Metadata
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ContentDetails;
