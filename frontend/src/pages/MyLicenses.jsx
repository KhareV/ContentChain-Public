import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Eye,
  CheckCircle,
  Loader,
  Package,
  Calendar,
  DollarSign,
  ExternalLink,
  Search,
  Filter,
  Crown,
  ShoppingBag,
  Star,
  MessageSquare,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useAccount, useContractRead } from "wagmi";
import { useNavigate } from "react-router-dom";
import {
  formatEther,
  formatAddress,
  getLicenseTypeName,
} from "../utils/formatters";
import { getIpfsUrl } from "../utils/ipfs";
import { useUserLicenses } from "../hooks/useUserLicenses";
import { useProfileExists } from "../hooks/useUserProfile";
import {
  useHasUserReviewed,
  useContentRating,
  getStarDisplay,
} from "../hooks/useReviewSystem";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";
import { LICENSE_DURATION_LABELS } from "../hooks/useIntegratedPurchase";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

// Component to display review info for each license
const LicenseReviewInfo = ({ contentId, isOwned, address }) => {
  const navigate = useNavigate();
  const { hasReviewed } = useHasUserReviewed(contentId, address);
  const { rating: contentRating } = useContentRating(contentId);

  // Don't show review button for owned content (you can't review your own content)
  if (isOwned) return null;

  const hasRating = contentRating && contentRating.totalReviews > 0;

  return (
    <div className="mt-3 pt-3 border-t border-purple-500/20">
      {/* Rating Display */}
      {hasRating && (
        <div className="flex items-center gap-2 mb-2">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => {
              const stars = getStarDisplay(contentRating.averageRating);
              return (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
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
          <span className="text-xs font-bold text-white">
            {getStarDisplay(contentRating.averageRating).value}
          </span>
          <span className="text-xs text-gray-400">
            ({contentRating.totalReviews?.toString() || "0"})
          </span>
        </div>
      )}

      {/* Review Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(`/reviews/${contentId}`)}
        className={`w-full px-3 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all ${
          hasReviewed
            ? "glass-dark text-purple-400 border border-purple-500/30"
            : "bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border border-yellow-500/30 hover:border-yellow-500/60"
        }`}
      >
        {hasReviewed ? (
          <>
            <MessageSquare className="w-3 h-3" />
            View Your Review
          </>
        ) : (
          <>
            <Star className="w-3 h-3" />
            Write a Review
          </>
        )}
      </motion.button>
    </div>
  );
};

// Component to display license expiration info from LicenseManager
const LicenseExpirationInfo = ({ contentId, address, licenseData }) => {
  const { data: licenseManagerLicenses } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getUserLicenses",
    args: [address],
    enabled: !!address && !licenseData, // Only fetch if not already provided
    watch: true,
  });

  // Use provided licenseData or find license for this content
  const contentLicense = React.useMemo(() => {
    if (licenseData) return licenseData;
    if (!licenseManagerLicenses) return null;
    return licenseManagerLicenses.find(
      (license) =>
        license.contentId?.toString() === contentId?.toString() &&
        license.isActive
    );
  }, [licenseManagerLicenses, contentId, licenseData]);

  if (!contentLicense) return null;

  const expirationDate = Number(contentLicense.expirationDate);
  const isPerpetual = expirationDate === 0;
  const now = Math.floor(Date.now() / 1000);
  const isExpired = !isPerpetual && now > expirationDate;
  const daysRemaining = isPerpetual
    ? null
    : Math.max(0, Math.floor((expirationDate - now) / 86400));

  return (
    <div className="mt-3 pt-3 border-t border-purple-500/20">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-400">
          License Type
        </span>
        <span className="text-xs font-bold text-purple-300">
          {LICENSE_DURATION_LABELS[Number(contentLicense.duration)] ||
            "Unknown"}
        </span>
      </div>

      {isPerpetual ? (
        <div className="flex items-center gap-2 text-xs text-green-400">
          <CheckCircle className="w-3 h-3" />
          <span className="font-semibold">Perpetual License</span>
        </div>
      ) : isExpired ? (
        <div className="flex items-center gap-2 text-xs text-red-400 mb-2">
          <AlertCircle className="w-3 h-3" />
          <span className="font-semibold">
            Expired on {new Date(expirationDate * 1000).toLocaleDateString()}
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-blue-400">
            <Clock className="w-3 h-3" />
            <span className="font-semibold">
              {daysRemaining} days remaining
            </span>
          </div>
          <div className="text-xs text-gray-400">
            Expires: {new Date(expirationDate * 1000).toLocaleDateString()}
          </div>
        </div>
      )}

      {!isPerpetual && Number(contentLicense.renewalCount) > 0 && (
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
          <RefreshCw className="w-3 h-3" />
          <span>Renewed {Number(contentLicense.renewalCount)} time(s)</span>
        </div>
      )}
    </div>
  );
};

const MyLicenses = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterType, setFilterType] = useState("all"); // all, purchased, owned

  // Check if user has a profile
  const { exists: hasProfile, isLoading: checkingProfile } =
    useProfileExists(address);

  // Redirect if not connected
  React.useEffect(() => {
    if (!isConnected) {
      navigate("/");
    }
  }, [isConnected, navigate]);

  // Fetch user's licenses using the custom hook
  const { licenses: myLicenses, isLoading: contentLoading } =
    useUserLicenses(address);

  // Filter and sort licenses
  const filteredLicenses = useMemo(() => {
    let filtered = [...myLicenses];

    // Filter by type
    if (filterType === "purchased") {
      filtered = filtered.filter((license) => !license.isOwned);
    } else if (filterType === "owned") {
      filtered = filtered.filter((license) => license.isOwned);
    }

    if (searchQuery) {
      filtered = filtered.filter((license) =>
        license.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => b.purchaseDate - a.purchaseDate);
        break;
      case "oldest":
        filtered.sort((a, b) => a.purchaseDate - b.purchaseDate);
        break;
      case "price-high":
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "price-low":
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      default:
        break;
    }

    return filtered;
  }, [myLicenses, searchQuery, sortBy, filterType]);

  const handleDownload = (content) => {
    // Open in new tab with IPFS gateway
    const url = getIpfsUrl(content.ipfsHash);
    window.open(url, "_blank");
  };

  const handleViewDetails = (content) => {
    navigate(`/content/${content.id.toString()}`);
  };

  if (!isConnected) {
    return null;
  }

  // Show profile required message
  if (!checkingProfile && !hasProfile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-2xl p-12 max-w-md mx-auto border-2 border-purple-500/30"
        >
          <Package className="w-20 h-20 text-purple-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4 gradient-text">
            Profile Required
          </h2>
          <p className="text-gray-400 mb-6">
            You need to create a profile to view your licenses
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/create-profile")}
            className="btn-primary w-full"
          >
            Create Profile
          </motion.button>
        </motion.div>
      </div>
    );
  }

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
        <motion.div
          className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -30, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-3">
            <motion.div
              animate={{
                rotate: [0, 360],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
            >
              <Package className="w-10 h-10 text-purple-400" />
            </motion.div>
            <h1 className="text-5xl font-black gradient-text">My Licenses</h1>
          </div>
          <p className="text-xl text-gray-400">
            Access and manage your purchased content licenses and owned content
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-12"
        >
          {[
            {
              label: "Total Licenses",
              value: filteredLicenses.length,
              icon: Package,
              gradient: "from-purple-500 to-pink-500",
            },
            {
              label: "Purchased",
              value: myLicenses.filter((l) => !l.isOwned).length,
              icon: ShoppingBag,
              gradient: "from-blue-500 to-cyan-500",
            },
            {
              label: "Owned Content",
              value: myLicenses.filter((l) => l.isOwned).length,
              icon: Crown,
              gradient: "from-yellow-500 to-orange-500",
            },
            {
              label: "Total Spent",
              value: `${formatEther(
                myLicenses
                  .filter((l) => !l.isOwned)
                  .reduce((sum, l) => sum + l.price, 0n)
              )} ETH`,
              icon: DollarSign,
              gradient: "from-green-500 to-emerald-500",
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="glass-card rounded-2xl p-6 border-2 border-purple-500/30 shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`p-3 rounded-lg bg-gradient-to-br ${stat.gradient}`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-6 mb-8 border-2 border-purple-500/30"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <input
                type="text"
                placeholder="Search licenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-primary w-full pl-12 pr-4"
              />
            </div>

            {/* Filter Type */}
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="all">All Licenses</option>
                <option value="purchased">Purchased Only</option>
                <option value="owned">My Content Only</option>
              </select>
            </div>

            {/* Sort */}
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-high">Price: High to Low</option>
                <option value="price-low">Price: Low to High</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {(checkingProfile || contentLoading) && (
          <div className="flex flex-col justify-center items-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-4"
            />
            <p className="text-purple-300 font-semibold">
              {checkingProfile
                ? "Checking profile..."
                : "Loading your licenses..."}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!contentLoading && filteredLicenses.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-purple-500/30"
            >
              <Package className="w-16 h-16 text-purple-400" />
            </motion.div>
            <p className="text-gray-400 text-lg mb-6">
              {searchQuery
                ? "No licenses found matching your search"
                : "You haven't purchased any licenses yet"}
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/marketplace")}
              className="btn-primary"
            >
              Browse Marketplace
            </motion.button>
          </motion.div>
        )}

        {/* Licenses Grid */}
        {!contentLoading && filteredLicenses.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredLicenses.map((license, index) => (
              <motion.div
                key={license.id.toString()}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="glass-card rounded-2xl overflow-hidden border-2 border-purple-500/20 hover:border-purple-500/40 transition-all group"
              >
                {/* Image */}
                <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900">
                  <img
                    src={getIpfsUrl(license.ipfsHash)}
                    alt={license.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/400x225?text=Content";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* License Badge */}
                  <div className="absolute top-4 right-4 px-3 py-1.5 bg-green-500/90 text-white text-xs font-bold rounded-full border-2 border-green-400 shadow-lg flex items-center gap-1.5">
                    {license.isOwned ? (
                      <>
                        <Crown className="w-3 h-3" />
                        Owner
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-3 h-3" />
                        Licensed
                      </>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-3 truncate group-hover:gradient-text transition-all">
                    {license.title}
                  </h3>

                  {/* Info Grid */}
                  <div className="space-y-2 mb-4">
                    {!license.isOwned && license.source && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Source</span>
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full ${
                            license.source === "LicenseManager"
                              ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                              : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                          }`}
                        >
                          {license.source === "LicenseManager"
                            ? "Time-Limited"
                            : "Perpetual"}
                        </span>
                      </div>
                    )}
                    {!license.isOwned && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Creator</span>
                        <span className="text-purple-300 font-mono">
                          {formatAddress(license.creator)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">License Type</span>
                      <span className="text-white font-bold">
                        {getLicenseTypeName(license.licenseType)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {license.isOwned ? "Price" : "Price Paid"}
                      </span>
                      <span className="text-green-400 font-bold">
                        {formatEther(license.price)} ETH
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {license.isOwned ? "Created" : "Purchase Date"}
                      </span>
                      <span className="text-white">
                        {license.purchaseDate.toLocaleDateString()}
                      </span>
                    </div>
                    {license.isOwned && license.totalSales > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Total Sales</span>
                        <span className="text-purple-400 font-bold">
                          {license.totalSales.toString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleDownload(license)}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-purple-500/50 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleViewDetails(license)}
                      className="px-4 py-3 glass-dark text-white rounded-xl font-bold flex items-center justify-center border border-purple-500/30 hover:border-purple-500/60 transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </motion.button>
                  </div>

                  {/* External Links */}
                  <div className="flex gap-2 mt-3">
                    <a
                      href={getIpfsUrl(license.ipfsHash, 0)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-xs text-center px-3 py-2 glass-dark text-purple-400 hover:text-purple-300 rounded-lg border border-purple-500/20 hover:border-purple-500/40 transition-all flex items-center justify-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      IPFS.io
                    </a>
                    <a
                      href={getIpfsUrl(license.ipfsHash, 2)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-xs text-center px-3 py-2 glass-dark text-purple-400 hover:text-purple-300 rounded-lg border border-purple-500/20 hover:border-purple-500/40 transition-all flex items-center justify-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Pinata
                    </a>
                  </div>

                  {/* License Expiration Info (from LicenseManager) */}
                  {!license.isOwned && (
                    <LicenseExpirationInfo
                      contentId={license.id}
                      address={address}
                      licenseData={license.licenseData} // Pass license data if available
                    />
                  )}

                  {/* Review Section */}
                  <LicenseReviewInfo
                    contentId={license.id}
                    isOwned={license.isOwned}
                    address={address}
                  />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default MyLicenses;
