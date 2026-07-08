import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount, useContractRead, useContractWrite } from "wagmi";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  ToggleLeft,
  ToggleRight,
  Loader,
  TrendingUp,
  DollarSign,
  Eye,
  Sparkles,
} from "lucide-react";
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
        ></motion.div>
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
        ></motion.div>
      </div>

      <div className="container mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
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
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </motion.div>
              <h1 className="text-5xl font-black gradient-text">
                Creator Dashboard
              </h1>
            </div>
            <p className="text-xl text-gray-400">
              Welcome back,{" "}
              <span className="text-purple-300 font-bold">
                {formatAddress(address)}
              </span>
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            whileHover={{ scale: 1.08, y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setUploadModalOpen(true)}
            className="mt-6 sm:mt-0 px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white font-black rounded-2xl shadow-2xl flex items-center gap-3 relative overflow-hidden group"
            style={{
              backgroundSize: "200% auto",
              boxShadow: "0 0 40px rgba(168, 85, 247, 0.5)",
            }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
            <Plus className="w-6 h-6 relative z-10" />
            <span className="relative z-10">Upload Content</span>
          </motion.button>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DashboardStats />
        </motion.div>

        {/* Enhanced Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-8 border-2 border-purple-500/30 mb-12 mt-12 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 dot-pattern opacity-10"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center"
                >
                  <TrendingUp className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-3xl font-black text-white">
                    Revenue Trend
                  </h2>
                  <p className="text-sm text-gray-400">
                    Last 30 days performance
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {["7D", "30D", "90D"].map((period, index) => (
                  <motion.button
                    key={period}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-xl font-bold transition-all ${
                      index === 1
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                        : "glass-dark text-gray-400 hover:text-white"
                    }`}
                  >
                    {period}
                  </motion.button>
                ))}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  strokeOpacity={0.3}
                />
                <XAxis
                  dataKey="day"
                  stroke="#9CA3AF"
                  style={{ fontSize: "12px", fontWeight: "bold" }}
                />
                <YAxis
                  stroke="#9CA3AF"
                  style={{ fontSize: "12px", fontWeight: "bold" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(17, 24, 39, 0.95)",
                    border: "2px solid #A855F7",
                    borderRadius: "12px",
                    padding: "12px",
                    backdropFilter: "blur(10px)",
                  }}
                  labelStyle={{ color: "#A855F7", fontWeight: "bold" }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#A855F7"
                  strokeWidth={3}
                  dot={{
                    fill: "#A855F7",
                    r: 6,
                    strokeWidth: 2,
                    stroke: "#fff",
                  }}
                  activeDot={{ r: 8, strokeWidth: 3 }}
                  fill="url(#colorRevenue)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Enhanced Content List */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-2xl p-8 border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
        >
          {/* Background Gradient */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full blur-3xl"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center"
              >
                <Eye className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h2 className="text-3xl font-black text-white">My Content</h2>
                <p className="text-sm text-gray-400">
                  Manage your uploaded content
                </p>
              </div>
            </div>

            {isLoading && (
              <div className="flex flex-col justify-center items-center py-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-4"
                ></motion.div>
                <p className="text-purple-300 font-semibold">
                  Loading your content...
                </p>
              </div>
            )}

            {!isLoading && (!creatorContent || creatorContent.length === 0) && (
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
                  <Plus className="w-16 h-16 text-purple-400" />
                </motion.div>
                <p className="text-gray-400 text-lg mb-6">
                  You haven't uploaded any content yet
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setUploadModalOpen(true)}
                  className="btn-primary"
                >
                  Upload your first content
                </motion.button>
              </motion.div>
            )}

            {!isLoading && creatorContent && creatorContent.length > 0 && (
              <div className="space-y-4">
                {creatorContent.map((content, index) => (
                  <motion.div
                    key={content.id.toString()}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className="glass-dark rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 border-2 border-purple-500/20 hover:border-purple-500/40 transition-all group relative overflow-hidden"
                  >
                    {/* Hover Glow Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    {/* Enhanced Image */}
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.1, rotate: 2 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-purple-500/30 shadow-lg">
                        <img
                          src={`${PINATA_GATEWAY}${content.ipfsHash}`}
                          alt={content.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/112?text=Content";
                          }}
                        />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-xs font-black text-white">
                          #{content.id.toString()}
                        </span>
                      </div>
                    </motion.div>

                    {/* Content Info */}
                    <div className="flex-grow">
                      <h3 className="text-xl font-black text-white mb-2 group-hover:gradient-text transition-all">
                        {content.title}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg">
                          <DollarSign className="w-4 h-4 text-green-400" />
                          <span className="text-gray-400">Price:</span>
                          <span className="text-white font-bold">
                            {formatEther(content.price)} ETH
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg">
                          <TrendingUp className="w-4 h-4 text-blue-400" />
                          <span className="text-gray-400">Sales:</span>
                          <span className="text-white font-bold">
                            {content.totalSales.toString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg">
                          <span className="text-gray-400">Status:</span>
                          <span
                            className={`font-bold ${
                              content.isActive
                                ? "text-green-400"
                                : "text-red-400"
                            }`}
                          >
                            {content.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Toggle Button */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleStatus?.({ args: [content.id] })}
                      className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold transition-all ${
                        content.isActive
                          ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/50"
                          : "glass-dark text-gray-400 hover:text-white border border-gray-600"
                      }`}
                    >
                      {content.isActive ? (
                        <>
                          <ToggleRight className="w-6 h-6" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-6 h-6" />
                          <span>Inactive</span>
                        </>
                      )}
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Enhanced Upload Modal */}
      <AnimatePresence>
        {uploadModalOpen && (
          <UploadModal
            isOpen={uploadModalOpen}
            onClose={() => setUploadModalOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CreatorDashboard;
