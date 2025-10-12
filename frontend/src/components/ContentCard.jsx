import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, CheckCircle, Eye, AlertCircle } from "lucide-react";
import {
  formatEther,
  formatAddress,
  getLicenseTypeName,
} from "../utils/formatters";
import { IPFS_GATEWAYS } from "../utils/constants";

const ContentCard = ({ content, onPurchase, isOwned = false }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [gatewayIndex, setGatewayIndex] = useState(0);

  const licenseColors = {
    0: "bg-blue-500/20 text-blue-300 border-blue-500/30", // PERSONAL
    1: "bg-green-500/20 text-green-300 border-green-500/30", // COMMERCIAL
    2: "bg-purple-500/20 text-purple-300 border-purple-500/30", // EXCLUSIVE
  };

  const handlePurchase = () => {
    if (!isOwned && content.isActive && onPurchase) {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03, y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl overflow-hidden border border-purple-500/20 backdrop-blur-sm shadow-lg hover:shadow-purple-500/20 hover:shadow-2xl group"
    >
      {/* Image Container */}
      <div className="relative aspect-video overflow-hidden bg-gray-800">
        {imageLoading && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        )}

        {!imageError && imageUrl ? (
          <img
            src={imageUrl}
            alt={content.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{ display: imageLoading ? "none" : "block" }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 p-4">
            <Eye className="w-16 h-16 text-gray-600 mb-2" />
            <p className="text-gray-500 text-sm font-semibold">
              Preview Not Available
            </p>
            <p className="text-gray-600 text-xs mt-1 text-center break-all">
              {content.ipfsHash?.substring(0, 20)}...
            </p>
            <p className="text-gray-700 text-xs mt-1">
              Tried {IPFS_GATEWAYS.length} gateways
            </p>
            {content.ipfsHash && (
              <div className="mt-3 flex flex-col gap-1">
                <a
                  href={`https://ipfs.io/ipfs/${content.ipfsHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 text-xs underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  IPFS.io ↗
                </a>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${content.ipfsHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 text-xs underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Pinata ↗
                </a>
              </div>
            )}
          </div>
        )}

        {/* Overlay with View Icon */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Eye className="w-12 h-12 text-white" />
        </div>

        {/* License Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              licenseColors[content.licenseType]
            }`}
          >
            {getLicenseTypeName(content.licenseType)}
          </span>
        </div>

        {/* Owned Badge */}
        {isOwned && (
          <div className="absolute top-3 left-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-300 border border-green-500/30 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Owned
            </span>
          </div>
        )}

        {/* Inactive Overlay */}
        {!content.isActive && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <span className="px-4 py-2 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg font-semibold">
              Inactive
            </span>
          </div>
        )}
      </div>

      {/* Content Details */}
      <div className="p-5">
        {/* Title */}
        <h3 className="text-lg font-bold text-white mb-2 truncate group-hover:text-purple-300 transition-colors">
          {content.title}
        </h3>

        {/* Creator */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-gray-400">
            <span className="text-xs">Creator:</span>
            <p className="font-mono text-purple-300">
              {formatAddress(content.creator)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Sales</p>
            <p className="text-sm font-semibold text-white">
              {content.totalSales.toString()}
            </p>
          </div>
        </div>

        {/* Price and Action */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div>
            <p className="text-xs text-gray-400">Price</p>
            <p className="text-xl font-bold text-white">
              {formatEther(content.price)}{" "}
              <span className="text-sm text-purple-300">ETH</span>
            </p>
          </div>

          <motion.button
            whileHover={{ scale: isOwned ? 1 : 1.05 }}
            whileTap={{ scale: isOwned ? 1 : 0.95 }}
            onClick={handlePurchase}
            disabled={isOwned || !content.isActive}
            className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all ${
              isOwned
                ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white cursor-default"
                : !content.isActive
                ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30"
            }`}
          >
            {isOwned ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Your Content
              </>
            ) : !content.isActive ? (
              <>
                <AlertCircle className="w-4 h-4" />
                Inactive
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
    </motion.div>
  );
};

export default ContentCard;
