import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Calendar,
  Download,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Award,
  Sparkles,
  BarChart3,
} from "lucide-react";

const Analytics = () => {
  const [dateRange, setDateRange] = useState("30d");

  // Mock data for charts
  const revenueData = Array.from({ length: 12 }, (_, i) => ({
    week: `Week ${i + 1}`,
    revenue: Math.random() * 2 + 0.5,
  }));

  const licenseData = [
    { name: "Personal", value: 45, color: "#3B82F6" },
    { name: "Commercial", value: 35, color: "#10B981" },
    { name: "Exclusive", value: 20, color: "#A855F7" },
  ];

  const topContentData = [
    { title: "Premium Design Kit", earnings: 2.5 },
    { title: "Video Template Pack", earnings: 1.8 },
    { title: "Photography Bundle", earnings: 1.5 },
    { title: "UI Components", earnings: 1.2 },
    { title: "Stock Images Set", earnings: 0.9 },
  ];

  const activityData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    purchases: Math.floor(Math.random() * 10),
  }));

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      <div className="container mx-auto relative z-10">
        {/* Enhanced Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-4 mb-3">
              <motion.div
                animate={{
                  rotate: [0, 360],
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                }}
                className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/50"
              >
                <BarChart3 className="w-8 h-8 text-white" />
              </motion.div>
              <div>
                <h1 className="text-5xl sm:text-6xl font-black gradient-text-alt">
                  Analytics Dashboard
                </h1>
                <p className="text-xl text-gray-400 mt-1">
                  Track your content performance and earnings
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="flex items-center gap-4 mt-6 sm:mt-0"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Enhanced Date Range Selector */}
            <div className="flex items-center gap-2 glass-card rounded-xl p-1.5 border-2 border-purple-500/30">
              {["7d", "30d", "90d", "All"].map((range) => (
                <motion.button
                  key={range}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDateRange(range)}
                  className={`px-5 py-2.5 rounded-lg font-bold transition-all ${
                    dateRange === range
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {range}
                </motion.button>
              ))}
            </div>

            {/* Enhanced Export Button */}
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 glass-card hover:glass text-white rounded-xl flex items-center gap-2 border-2 border-purple-500/30 font-bold shadow-lg"
            >
              <Download className="w-5 h-5" />
              Export
            </motion.button>
          </motion.div>
        </div>

        {/* Enhanced Charts Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Enhanced Revenue Trend */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card rounded-2xl p-8 border-2 border-blue-500/30 shadow-2xl shadow-blue-500/20 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">
                    Revenue Trend
                  </h2>
                  <p className="text-sm text-gray-400">
                    Weekly performance overview
                  </p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#374151"
                    strokeOpacity={0.3}
                  />
                  <XAxis
                    dataKey="week"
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
                      border: "2px solid #3B82F6",
                      borderRadius: "12px",
                      backdropFilter: "blur(10px)",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    dot={{
                      fill: "#3B82F6",
                      r: 6,
                      strokeWidth: 2,
                      stroke: "#fff",
                    }}
                    name="Revenue (ETH)"
                    fill="url(#colorRev)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Enhanced License Distribution */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card rounded-2xl p-8 border-2 border-purple-500/30 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">
                    License Distribution
                  </h2>
                  <p className="text-sm text-gray-400">By license type</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={licenseData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={110}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {licenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(17, 24, 39, 0.95)",
                      border: "2px solid #A855F7",
                      borderRadius: "12px",
                      backdropFilter: "blur(10px)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Enhanced Top Content */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card rounded-2xl p-8 border-2 border-green-500/30 shadow-2xl shadow-green-500/20 relative overflow-hidden"
          >
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-gradient-to-tl from-green-500/10 to-transparent rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">
                    Top Earning Content
                  </h2>
                  <p className="text-sm text-gray-400">Best performers</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={topContentData} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#374151"
                    strokeOpacity={0.3}
                  />
                  <XAxis
                    type="number"
                    stroke="#9CA3AF"
                    style={{ fontSize: "12px", fontWeight: "bold" }}
                  />
                  <YAxis
                    dataKey="title"
                    type="category"
                    stroke="#9CA3AF"
                    width={180}
                    style={{ fontSize: "12px", fontWeight: "bold" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(17, 24, 39, 0.95)",
                      border: "2px solid #10B981",
                      borderRadius: "12px",
                      backdropFilter: "blur(10px)",
                    }}
                  />
                  <Bar
                    dataKey="earnings"
                    fill="#10B981"
                    radius={[0, 12, 12, 0]}
                    name="Earnings (ETH)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Enhanced Purchase Activity */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-card rounded-2xl p-8 border-2 border-pink-500/30 shadow-2xl shadow-pink-500/20 relative overflow-hidden"
          >
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-pink-500/10 to-transparent rounded-full blur-3xl"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white">
                    Purchase Activity
                  </h2>
                  <p className="text-sm text-gray-400">Daily transactions</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient
                      id="colorPurchases"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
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
                      border: "2px solid #EC4899",
                      borderRadius: "12px",
                      backdropFilter: "blur(10px)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="purchases"
                    stroke="#EC4899"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPurchases)"
                    name="Purchases"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </motion.div>

        {/* Enhanced Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12"
        >
          {[
            {
              label: "Total Revenue",
              value: "12.5 ETH",
              change: "+23%",
              positive: true,
              icon: DollarSign,
              color: "from-green-500 to-emerald-500",
              glow: "shadow-green-500/50",
            },
            {
              label: "Total Sales",
              value: "156",
              change: "+18%",
              positive: true,
              icon: ShoppingCart,
              color: "from-blue-500 to-cyan-500",
              glow: "shadow-blue-500/50",
            },
            {
              label: "Avg. Sale Price",
              value: "0.08 ETH",
              change: "+5%",
              positive: true,
              icon: TrendingUp,
              color: "from-purple-500 to-pink-500",
              glow: "shadow-purple-500/50",
            },
            {
              label: "Conversion Rate",
              value: "3.2%",
              change: "-2%",
              positive: false,
              icon: Award,
              color: "from-orange-500 to-red-500",
              glow: "shadow-orange-500/50",
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`glass-card rounded-2xl p-6 border-2 border-purple-500/30 shadow-xl ${stat.glow} relative overflow-hidden group cursor-pointer`}
            >
              {/* Background Gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity`}
              ></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-14 h-14 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg ${stat.glow}`}
                  >
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: index * 0.2,
                    }}
                  >
                    <Sparkles className="w-5 h-5 text-yellow-400" />
                  </motion.div>
                </div>

                <p className="text-gray-400 text-sm mb-2 font-semibold uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-4xl font-black text-white mb-3 gradient-text">
                  {stat.value}
                </p>
                <div className="flex items-center gap-2">
                  <div
                    className={`px-3 py-1 rounded-full text-sm font-bold ${
                      stat.positive
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {stat.change}
                  </div>
                  <span className="text-xs text-gray-500">
                    from last period
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Analytics;
