import React, { useState, useMemo } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Search,
  Filter,
  Loader,
  Sparkles,
  TrendingUp,
  Grid,
  List,
  DollarSign,
  Calendar,
  Music,
  Video,
  Image as ImageIcon,
  FileText,
  Box,
  Code,
  Palette,
  Layout,
  Folder,
  Tag,
} from "lucide-react";
import {
  useAccount,
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import ContentCard from "../components/ContentCard";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { CONTENT_CATEGORIES } from "../utils/constants";

const Marketplace = () => {
  const { address } = useAccount();
  const [searchQuery, setSearchQuery] = useState("");
  const [creatorSearch, setCreatorSearch] = useState("");
  const [licenseFilter, setLicenseFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [dateFilter, setDateFilter] = useState("all"); // all, today, week, month
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState("grid");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const itemsPerPage = 12;
  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 100], [0, -20]);

  // Category icon mapping
  const categoryIcons = {
    all: Grid,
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

  // Fetch all active content
  const {
    data: allContent,
    isLoading: contentLoading,
    refetch,
  } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getAllActiveContent",
    watch: true,
  });

  // Purchase license function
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
      },
    });

  // Filter and sort content
  const filteredContent = useMemo(() => {
    if (!allContent) return [];

    let filtered = [...allContent];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((content) =>
        content.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Creator search
    if (creatorSearch) {
      filtered = filtered.filter((content) =>
        content.creator.toLowerCase().includes(creatorSearch.toLowerCase())
      );
    }

    // Category filter (check metadata from IPFS or local storage)
    if (categoryFilter !== "all") {
      filtered = filtered.filter((content) => {
        // Get category from metadata (stored in localStorage or fetched from IPFS)
        const category =
          localStorage.getItem(`content_${content.id}_category`) ||
          content.category ||
          "other";
        return category === categoryFilter;
      });
    }

    // License type filter
    if (licenseFilter !== "all") {
      const licenseTypeMap = { personal: 0, commercial: 1, exclusive: 2 };
      filtered = filtered.filter(
        (content) => content.licenseType === licenseTypeMap[licenseFilter]
      );
    }

    // Price range filter
    if (priceRange.min !== "" || priceRange.max !== "") {
      filtered = filtered.filter((content) => {
        const price = Number(content.price);
        const min = priceRange.min !== "" ? Number(priceRange.min) * 1e18 : 0;
        const max =
          priceRange.max !== "" ? Number(priceRange.max) * 1e18 : Infinity;
        return price >= min && price <= max;
      });
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = Date.now() / 1000; // Current time in seconds
      const filterMap = {
        today: 86400, // 1 day in seconds
        week: 604800, // 7 days
        month: 2592000, // 30 days
      };
      const cutoff = now - filterMap[dateFilter];
      filtered = filtered.filter(
        (content) => Number(content.createdAt) >= cutoff
      );
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => Number(b.id) - Number(a.id));
        break;
      case "price-low":
        filtered.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price-high":
        filtered.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "popular":
        filtered.sort((a, b) => Number(b.totalSales) - Number(a.totalSales));
        break;
      default:
        break;
    }

    return filtered;
  }, [
    allContent,
    searchQuery,
    creatorSearch,
    categoryFilter,
    licenseFilter,
    priceRange,
    dateFilter,
    sortBy,
  ]);

  // Pagination
  const totalPages = Math.ceil(filteredContent.length / itemsPerPage);
  const paginatedContent = filteredContent.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Check ownership for each content
  const checkOwnership = (contentId) => {
    // This would normally use useContractRead for hasLicense mapping
    // For simplicity, we'll assume we need to check per item
    return false; // Placeholder
  };

  // Check if user is the creator
  const isCreator = (creatorAddress) => {
    return address && creatorAddress?.toLowerCase() === address.toLowerCase();
  };

  const handlePurchase = (content) => {
    // Prevent purchasing own content
    if (isCreator(content.creator)) {
      alert("You cannot purchase your own content!");
      return;
    }

    if (purchaseLicense && content.price) {
      purchaseLicense({
        args: [content.id],
        value: content.price,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 -right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
          }}
        ></motion.div>
        <motion.div
          className="absolute bottom-20 -left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
          }}
        ></motion.div>
      </div>

      <div className="container mx-auto relative z-10">
        {/* Enhanced Header */}
        <motion.div className="text-center mb-16" style={{ y: headerY }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-block mb-4"
          >
            <Sparkles className="w-16 h-16 text-yellow-400 mx-auto animate-pulse" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6"
          >
            <span className="gradient-text">Content Marketplace</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl sm:text-2xl text-gray-300 max-w-3xl mx-auto"
          >
            Discover and license{" "}
            <span className="text-purple-400 font-bold">premium content</span>{" "}
            from creators worldwide
          </motion.p>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center gap-8 mt-8 flex-wrap"
          >
            {[
              {
                label: "Total Content",
                value: filteredContent.length,
                icon: Grid,
              },
              { label: "Active Creators", value: "500+", icon: TrendingUp },
              { label: "Licenses Sold", value: "10K+", icon: Sparkles },
            ].map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.1, y: -5 }}
                className="flex items-center gap-3 px-6 py-3 glass-card rounded-xl border border-purple-500/30"
              >
                <stat.icon className="w-5 h-5 text-purple-400" />
                <div className="text-left">
                  <div className="text-sm text-gray-400">{stat.label}</div>
                  <div className="text-lg font-black gradient-text">
                    {stat.value}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Category Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <Tag className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Browse by Category</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {CONTENT_CATEGORIES.map((category, index) => {
              const IconComponent = categoryIcons[category.id];
              return (
                <motion.button
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setCategoryFilter(category.id);
                    setCurrentPage(1);
                  }}
                  className={`px-5 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${
                    categoryFilter === category.id
                      ? `bg-gradient-to-r ${category.gradient} text-white shadow-lg shadow-${category.color}-500/50 border-2 border-transparent`
                      : "glass-card text-gray-300 hover:text-white border-2 border-purple-500/20 hover:border-purple-500/40"
                  }`}
                >
                  {IconComponent && <IconComponent className="w-4 h-4" />}
                  <span>{category.name}</span>
                  {categoryFilter === category.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-2 h-2 bg-white rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Enhanced Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-2xl p-8 mb-12 border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20"
        >
          {/* Basic Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {/* Enhanced Search */}
            <div className="relative md:col-span-2 group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400 group-focus-within:text-purple-300 transition-colors" />
              <input
                type="text"
                placeholder="Search content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-primary w-full pl-12 pr-4"
              />
              <motion.div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity -z-10 blur-xl" />
            </div>

            {/* Enhanced License Filter */}
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400 pointer-events-none" />
              <select
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="all">All Licenses</option>
                <option value="personal">Personal Use</option>
                <option value="commercial">Commercial Use</option>
                <option value="exclusive">Exclusive Rights</option>
              </select>
            </div>

            {/* Enhanced Sort */}
            <div className="relative group">
              <TrendingUp className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-purple-400 hover:text-purple-300 font-bold mb-4 flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            {showAdvancedFilters ? "Hide" : "Show"} Advanced Filters
          </button>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pt-6 border-t border-purple-500/20"
            >
              {/* Creator Search */}
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  placeholder="Search by creator address..."
                  value={creatorSearch}
                  onChange={(e) => setCreatorSearch(e.target.value)}
                  className="input-primary w-full pl-12 pr-4"
                />
              </div>

              {/* Price Range Min */}
              <div className="relative group">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="number"
                  placeholder="Min price (ETH)"
                  value={priceRange.min}
                  onChange={(e) =>
                    setPriceRange({ ...priceRange, min: e.target.value })
                  }
                  className="input-primary w-full pl-12 pr-4"
                  step="0.001"
                  min="0"
                />
              </div>

              {/* Price Range Max */}
              <div className="relative group">
                <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="number"
                  placeholder="Max price (ETH)"
                  value={priceRange.max}
                  onChange={(e) =>
                    setPriceRange({ ...priceRange, max: e.target.value })
                  }
                  className="input-primary w-full pl-12 pr-4"
                  step="0.001"
                  min="0"
                />
              </div>

              {/* Date Filter */}
              <div className="relative group">
                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>

              {/* Clear Filters Button */}
              <div className="md:col-span-2 flex items-center">
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setCreatorSearch("");
                    setCategoryFilter("all");
                    setLicenseFilter("all");
                    setPriceRange({ min: "", max: "" });
                    setDateFilter("all");
                  }}
                  className="px-6 py-3 glass-dark text-purple-400 hover:text-white rounded-xl font-bold border border-purple-500/30 hover:border-purple-500/60 transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            </motion.div>
          )}

          {/* View Mode Toggle */}
          <div className="flex justify-between items-center mt-6 pt-6 border-t border-purple-500/20">
            <div className="text-sm text-gray-400">
              Showing{" "}
              <span className="text-white font-bold">
                {paginatedContent.length}
              </span>{" "}
              of{" "}
              <span className="text-white font-bold">
                {filteredContent.length}
              </span>{" "}
              items
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("grid")}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === "grid"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                    : "glass-dark text-gray-400 hover:text-white"
                }`}
              >
                <Grid className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("list")}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === "list"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                    : "glass-dark text-gray-400 hover:text-white"
                }`}
              >
                <List className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Loading State */}
        {contentLoading && (
          <div className="flex flex-col justify-center items-center py-32">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-20 h-20 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-6"
            ></motion.div>
            <p className="text-purple-300 text-lg font-semibold animate-pulse">
              Loading amazing content...
            </p>
          </div>
        )}

        {/* Enhanced Content Grid */}
        {!contentLoading && paginatedContent.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className={`grid gap-8 mb-12 ${
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}
          >
            {paginatedContent.map((content, index) => (
              <motion.div
                key={content.id.toString()}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ContentCard
                  content={content}
                  onPurchase={handlePurchase}
                  isOwned={isCreator(content.creator)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Enhanced Empty State */}
        {!contentLoading && paginatedContent.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32"
          >
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
              className="w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-purple-500/30"
            >
              <Search className="w-16 h-16 text-purple-400" />
            </motion.div>
            <h3 className="text-3xl font-black text-white mb-3">
              No content found
            </h3>
            <p className="text-xl text-gray-400 mb-8">
              {searchQuery ||
              licenseFilter !== "all" ||
              categoryFilter !== "all"
                ? "Try adjusting your filters"
                : "Be the first to upload content!"}
            </p>
            {(searchQuery ||
              licenseFilter !== "all" ||
              categoryFilter !== "all") && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchQuery("");
                  setLicenseFilter("all");
                  setCategoryFilter("all");
                }}
                className="btn-primary"
              >
                Clear Filters
              </motion.button>
            )}
          </motion.div>
        )}

        {/* Enhanced Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center items-center gap-3 mt-12"
          >
            <motion.button
              whileHover={{ scale: 1.05, x: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-6 py-3 glass-card hover:glass text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold border border-purple-500/30"
            >
              Previous
            </motion.button>

            <div className="flex gap-2">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <motion.button
                    key={pageNum}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-12 h-12 rounded-xl transition-all font-bold ${
                      currentPage === pageNum
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl shadow-purple-500/50"
                        : "glass-card hover:glass text-white border border-purple-500/20"
                    }`}
                  >
                    {pageNum}
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              whileHover={{ scale: 1.05, x: 2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-6 py-3 glass-card hover:glass text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold border border-purple-500/30"
            >
              Next
            </motion.button>
          </motion.div>
        )}

        {/* Enhanced Purchase Success Toast */}
        {purchaseSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-8 right-8 glass-card border-2 border-green-500/50 text-white px-8 py-6 rounded-2xl shadow-2xl shadow-green-500/50 z-50"
          >
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 360, 0] }}
                transition={{ duration: 0.5 }}
                className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center"
              >
                <Sparkles className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <div className="font-black text-lg mb-1">
                  Purchase Successful!
                </div>
                <div className="text-sm text-gray-300">
                  License has been acquired
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Marketplace;
