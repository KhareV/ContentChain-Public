import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Download,
  Filter,
  Search,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { useAccount } from "wagmi";
import { useNavigate } from "react-router-dom";
import { formatEther, formatAddress } from "../utils/formatters";
import { useUserTransactions } from "../hooks/useUserTransactions";

const TransactionHistory = () => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all"); // all, purchases, sales
  const [sortBy, setSortBy] = useState("newest");
  const [dateRange, setDateRange] = useState("all"); // all, week, month, year

  // Redirect if not connected
  React.useEffect(() => {
    if (!isConnected) {
      navigate("/");
    }
  }, [isConnected, navigate]);

  // Fetch user transactions using the custom hook
  const {
    transactions,
    stats,
    isLoading: contentLoading,
  } = useUserTransactions(address);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    // Type filter
    if (filterType !== "all") {
      filtered = filtered.filter((tx) => tx.type === filterType);
    }

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (tx) =>
          tx.contentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tx.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Date range filter
    const now = new Date();
    if (dateRange !== "all") {
      const rangeMap = {
        week: 7,
        month: 30,
        year: 365,
      };
      const days = rangeMap[dateRange];
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter((tx) => tx.date >= cutoff);
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => b.date - a.date);
        break;
      case "oldest":
        filtered.sort((a, b) => a.date - b.date);
        break;
      case "amount-high":
        filtered.sort((a, b) => Number(b.amount) - Number(a.amount));
        break;
      case "amount-low":
        filtered.sort((a, b) => Number(a.amount) - Number(b.amount));
        break;
      default:
        break;
    }

    return filtered;
  }, [transactions, filterType, searchQuery, dateRange, sortBy]);

  const exportToCSV = () => {
    const headers = ["Date", "Type", "Content", "Amount (ETH)", "Status"];
    const rows = filteredTransactions.map((tx) => [
      tx.date.toLocaleString(),
      tx.type,
      tx.contentTitle,
      formatEther(tx.amount),
      tx.status,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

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
        />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <FileText className="w-10 h-10 text-purple-400" />
                <h1 className="text-5xl font-black gradient-text">
                  Transaction History
                </h1>
              </div>
              <p className="text-xl text-gray-400">
                View and manage all your marketplace transactions
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportToCSV}
              disabled={filteredTransactions.length === 0}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-5 h-5" />
              Export CSV
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12"
        >
          {[
            {
              label: "Total Transactions",
              value: stats.totalTransactions,
              icon: FileText,
              gradient: "from-purple-500 to-pink-500",
            },
            {
              label: "Sales",
              value: stats.totalSales,
              icon: TrendingUp,
              gradient: "from-green-500 to-emerald-500",
            },
            {
              label: "Purchases",
              value: stats.totalPurchases,
              icon: TrendingDown,
              gradient: "from-blue-500 to-cyan-500",
            },
            {
              label: "Total Revenue",
              value: `${formatEther(stats.totalRevenue)} ETH`,
              icon: DollarSign,
              gradient: "from-green-500 to-emerald-500",
            },
            {
              label: "Total Spent",
              value: `${formatEther(stats.totalSpent)} ETH`,
              icon: DollarSign,
              gradient: "from-red-500 to-orange-500",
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-primary w-full pl-12 pr-4"
              />
            </div>

            {/* Type Filter */}
            <div className="relative group">
              <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="sale">Sales Only</option>
                <option value="purchase">Purchases Only</option>
              </select>
            </div>

            {/* Date Range */}
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="all">All Time</option>
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="year">Last Year</option>
              </select>
            </div>

            {/* Sort */}
            <div className="relative group">
              <ChevronDown className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-primary w-full pl-12 pr-4 appearance-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="amount-high">Amount: High to Low</option>
                <option value="amount-low">Amount: Low to High</option>
              </select>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-purple-500/20 text-sm text-gray-400">
            Showing{" "}
            <span className="text-white font-bold">
              {filteredTransactions.length}
            </span>{" "}
            of{" "}
            <span className="text-white font-bold">{transactions.length}</span>{" "}
            transactions
          </div>
        </motion.div>

        {/* Loading State */}
        {contentLoading && (
          <div className="flex flex-col justify-center items-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mb-4"
            />
            <p className="text-purple-300 font-semibold">
              Loading transactions...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!contentLoading && filteredTransactions.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <FileText className="w-20 h-20 text-purple-400/50 mx-auto mb-6" />
            <p className="text-gray-400 text-lg mb-6">
              {searchQuery || filterType !== "all" || dateRange !== "all"
                ? "No transactions found matching your filters"
                : "No transactions yet"}
            </p>
            {(searchQuery || filterType !== "all" || dateRange !== "all") && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchQuery("");
                  setFilterType("all");
                  setDateRange("all");
                }}
                className="btn-primary"
              >
                Clear Filters
              </motion.button>
            )}
          </motion.div>
        )}

        {/* Transactions List */}
        {!contentLoading && filteredTransactions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="space-y-4"
          >
            {filteredTransactions.map((tx, index) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.01, x: 5 }}
                className="glass-card rounded-xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left Section */}
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl ${
                        tx.type === "sale"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {tx.type === "sale" ? (
                        <TrendingUp className="w-6 h-6" />
                      ) : (
                        <TrendingDown className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">
                        {tx.contentTitle}
                        {tx.totalSales && tx.totalSales > 1 && (
                          <span className="text-sm text-gray-400 ml-2">
                            (×{tx.totalSales})
                          </span>
                        )}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-sm">
                        <span className="text-gray-400">
                          {tx.date.toLocaleString()}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            tx.type === "sale"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-blue-500/20 text-blue-400"
                          }`}
                        >
                          {tx.type === "sale" ? "Sale" : "Purchase"}
                        </span>
                        {tx.source && (
                          <span className="px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-400">
                            {tx.source === "ContentMarketplace"
                              ? "Marketplace"
                              : "License Manager"}
                          </span>
                        )}
                        {tx.licenseType && (
                          <span className="px-2 py-0.5 rounded-full font-bold bg-yellow-500/20 text-yellow-400">
                            {tx.licenseType}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            tx.status === "expired"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                        >
                          {tx.status}
                        </span>
                        {tx.expirationDate && (
                          <span className="text-gray-400">
                            Expires: {tx.expirationDate.toLocaleDateString()}
                          </span>
                        )}
                        {tx.renewalCount > 0 && (
                          <span className="text-gray-400">
                            Renewed {tx.renewalCount}×
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Section */}
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-black text-white">
                        {formatEther(
                          tx.totalSales
                            ? tx.amount * BigInt(tx.totalSales)
                            : tx.amount
                        )}{" "}
                        ETH
                      </p>
                      <p className="text-sm text-gray-400 font-mono">
                        ID: {tx.contentId.toString()}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        navigate(`/content/${tx.contentId.toString()}`)
                      }
                      className="p-3 glass-dark rounded-xl hover:bg-purple-500/20 transition-all"
                    >
                      <ExternalLink className="w-5 h-5 text-purple-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default TransactionHistory;
