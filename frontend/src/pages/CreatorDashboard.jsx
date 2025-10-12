import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAccount, useContractRead, useContractWrite } from "wagmi";
import { useNavigate } from "react-router-dom";
import { Plus, ToggleLeft, ToggleRight, Loader } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import DashboardStats from "../components/DashboardStats";
import UploadModal from "../components/UploadModal";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { formatEther, formatAddress } from "../utils/formatters";
import { PINATA_GATEWAY } from "../utils/constants";

const CreatorDashboard = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Redirect if not connected
  React.useEffect(() => {
    if (!isConnected) {
      navigate("/");
    }
  }, [isConnected, navigate]);

  // Fetch creator content
  const {
    data: creatorContent,
    isLoading,
    refetch,
  } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getCreatorContent",
    args: [address],
    watch: true,
    enabled: !!address,
  });

  // Toggle content status
  const { write: toggleStatus } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "toggleContentStatus",
    onSuccess: () => {
      refetch();
    },
  });

  // Mock revenue data for chart
  const revenueData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    revenue: Math.random() * 0.5,
  }));

  if (!isConnected) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Creator Dashboard
            </h1>
            <p className="text-gray-400">
              Welcome back, {formatAddress(address)}
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setUploadModalOpen(true)}
            className="mt-4 sm:mt-0 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/30 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Upload Content
          </motion.button>
        </div>

        {/* Stats */}
        <DashboardStats />

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20 mb-8 mt-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">
            Revenue Trend (30 Days)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="day" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "1px solid #7C3AED",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#A855F7"
                strokeWidth={2}
                dot={{ fill: "#A855F7" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Content List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
        >
          <h2 className="text-2xl font-bold text-white mb-6">My Content</h2>

          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader className="w-8 h-8 text-purple-400 animate-spin" />
            </div>
          )}

          {!isLoading && (!creatorContent || creatorContent.length === 0) && (
            <div className="text-center py-12">
              <p className="text-gray-400 mb-4">
                You haven't uploaded any content yet
              </p>
              <button
                onClick={() => setUploadModalOpen(true)}
                className="text-purple-400 hover:text-purple-300 font-semibold"
              >
                Upload your first content
              </button>
            </div>
          )}

          {!isLoading && creatorContent && creatorContent.length > 0 && (
            <div className="space-y-4">
              {creatorContent.map((content) => (
                <div
                  key={content.id.toString()}
                  className="bg-gray-900/50 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-purple-500/10"
                >
                  <img
                    src={`${PINATA_GATEWAY}${content.ipfsHash}`}
                    alt={content.title}
                    className="w-24 h-24 rounded-lg object-cover"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/96?text=Content";
                    }}
                  />

                  <div className="flex-grow">
                    <h3 className="text-lg font-bold text-white mb-1">
                      {content.title}
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                      <span>Price: {formatEther(content.price)} ETH</span>
                      <span>Sales: {content.totalSales.toString()}</span>
                      <span>
                        Status:{" "}
                        <span
                          className={
                            content.isActive ? "text-green-400" : "text-red-400"
                          }
                        >
                          {content.isActive ? "Active" : "Inactive"}
                        </span>
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleStatus?.({ args: [content.id] })}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    {content.isActive ? (
                      <>
                        <ToggleRight className="w-5 h-5 text-green-400" />
                        <span className="text-white">Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-5 h-5 text-gray-400" />
                        <span className="text-white">Inactive</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
      />
    </motion.div>
  );
};

export default CreatorDashboard;
