import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Loader } from "lucide-react";
import {
  useAccount,
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import ContentCard from "../components/ContentCard";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

const Marketplace = () => {
  const { address } = useAccount();
  const [searchQuery, setSearchQuery] = useState("");
  const [licenseFilter, setLicenseFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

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

    // License type filter
    if (licenseFilter !== "all") {
      const licenseTypeMap = { personal: 0, commercial: 1, exclusive: 2 };
      filtered = filtered.filter(
        (content) => content.licenseType === licenseTypeMap[licenseFilter]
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
  }, [allContent, searchQuery, licenseFilter, sortBy]);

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
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-bold text-white mb-4"
          >
            Content Marketplace
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-400"
          >
            Discover and license premium content from creators worldwide
          </motion.p>
        </div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 mb-8 border border-purple-500/20"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-purple-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>

            {/* License Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-purple-500/20 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors appearance-none"
              >
                <option value="all">All Licenses</option>
                <option value="personal">Personal Use</option>
                <option value="commercial">Commercial Use</option>
                <option value="exclusive">Exclusive Rights</option>
              </select>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/20 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </motion.div>

        {/* Loading State */}
        {contentLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader className="w-12 h-12 text-purple-400 animate-spin" />
          </div>
        )}

        {/* Content Grid */}
        {!contentLoading && paginatedContent.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8"
          >
            {paginatedContent.map((content) => (
              <ContentCard
                key={content.id.toString()}
                content={content}
                onPurchase={handlePurchase}
                isOwned={isCreator(content.creator)} // Show "Your Content" for creator
              />
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {!contentLoading && paginatedContent.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-gray-600" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              No content found
            </h3>
            <p className="text-gray-400">
              {searchQuery || licenseFilter !== "all"
                ? "Try adjusting your filters"
                : "Be the first to upload content!"}
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-900 disabled:text-gray-600 text-white rounded-lg transition-colors"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentPage === page
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                    : "bg-gray-800 hover:bg-gray-700 text-white"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-900 disabled:text-gray-600 text-white rounded-lg transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Purchase Success Toast */}
        {purchaseSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-lg"
          >
            Purchase successful! License acquired.
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Marketplace;
