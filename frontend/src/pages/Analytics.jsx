import React, { useState } from "react";
import { motion } from "framer-motion";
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
import { Calendar, Download } from "lucide-react";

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
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-gray-400">
              Track your content performance and earnings
            </p>
          </div>

          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            {/* Date Range Selector */}
            <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-1 border border-purple-500/20">
              {["7d", "30d", "90d", "All"].map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-4 py-2 rounded-md transition-colors ${
                    dateRange === range
                      ? "bg-purple-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Export Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center gap-2 border border-purple-500/20"
            >
              <Download className="w-4 h-4" />
              Export
            </motion.button>
          </div>
        </div>

        {/* Charts Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Revenue Trend */}
          <motion.div
            variants={itemVariants}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
          >
            <h2 className="text-xl font-bold text-white mb-6">Revenue Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="week" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #7C3AED",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#A855F7"
                  strokeWidth={3}
                  dot={{ fill: "#A855F7", r: 5 }}
                  name="Revenue (ETH)"
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* License Distribution */}
          <motion.div
            variants={itemVariants}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
          >
            <h2 className="text-xl font-bold text-white mb-6">
              License Distribution
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={licenseData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {licenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #7C3AED",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Content */}
          <motion.div
            variants={itemVariants}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
          >
            <h2 className="text-xl font-bold text-white mb-6">
              Top Earning Content
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topContentData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9CA3AF" />
                <YAxis
                  dataKey="title"
                  type="category"
                  stroke="#9CA3AF"
                  width={150}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid #7C3AED",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="earnings"
                  fill="#10B981"
                  radius={[0, 8, 8, 0]}
                  name="Earnings (ETH)"
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Purchase Activity */}
          <motion.div
            variants={itemVariants}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
          >
            <h2 className="text-xl font-bold text-white mb-6">
              Purchase Activity
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient
                    id="colorPurchases"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="purchases"
                  stroke="#A855F7"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorPurchases)"
                  name="Purchases"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </motion.div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8"
        >
          {[
            {
              label: "Total Revenue",
              value: "12.5 ETH",
              change: "+23%",
              positive: true,
            },
            {
              label: "Total Sales",
              value: "156",
              change: "+18%",
              positive: true,
            },
            {
              label: "Avg. Sale Price",
              value: "0.08 ETH",
              change: "+5%",
              positive: true,
            },
            {
              label: "Conversion Rate",
              value: "3.2%",
              change: "-2%",
              positive: false,
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-500/20"
            >
              <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold text-white mb-2">{stat.value}</p>
              <p
                className={`text-sm font-semibold ${
                  stat.positive ? "text-green-400" : "text-red-400"
                }`}
              >
                {stat.change} from last period
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Analytics;
