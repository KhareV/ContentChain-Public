import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  FileText,
  ShoppingBag,
  DollarSign,
  Loader,
} from "lucide-react";
import {
  useAccount,
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import { formatEther } from "../utils/formatters";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

const DashboardStats = () => {
  const { address } = useAccount();
  const [animatedEarnings, setAnimatedEarnings] = useState(0);

  // Fetch creator earnings
  const { data: earnings, isLoading: earningsLoading } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "creatorEarnings",
    args: [address],
    watch: true,
  });

  // Fetch creator content
  const { data: creatorContent, isLoading: contentLoading } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getCreatorContent",
    args: [address],
    watch: true,
  });

  // Withdraw function
  const { write: withdraw, data: withdrawData } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "withdraw",
    onError: (error) => {
      console.error("Withdraw error:", error);
      alert("Withdrawal failed. You may not have any earnings to withdraw.");
    },
    onSuccess: () => {
      console.log("Withdrawal initiated successfully");
    },
  });

  const { isLoading: isWithdrawing, isSuccess: withdrawSuccess } =
    useWaitForTransaction({
      hash: withdrawData?.hash,
      onSuccess: () => {
        alert("Successfully withdrawn earnings!");
      },
      onError: (error) => {
        console.error("Transaction error:", error);
        alert("Transaction failed. Please check your wallet and try again.");
      },
    });

  // Calculate stats
  const totalContent = creatorContent?.length || 0;
  const totalSales =
    creatorContent?.reduce(
      (sum, content) => sum + Number(content.totalSales),
      0
    ) || 0;
  const averagePrice =
    totalContent > 0
      ? creatorContent.reduce(
          (sum, content) => sum + content.price,
          0n // BigInt zero
        ) / BigInt(totalContent)
      : 0n;

  // Animate earnings counter
  useEffect(() => {
    if (earnings) {
      const target = parseFloat(formatEther(earnings));
      const duration = 1000;
      const steps = 60;
      const increment = target / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          setAnimatedEarnings(target);
          clearInterval(timer);
        } else {
          setAnimatedEarnings(current);
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [earnings]);

  const stats = [
    {
      label: "Total Earnings",
      value: `${animatedEarnings.toFixed(4)} ETH`,
      icon: DollarSign,
      gradient: "from-green-500 to-emerald-500",
      loading: earningsLoading,
    },
    {
      label: "Total Content",
      value: totalContent,
      icon: FileText,
      gradient: "from-blue-500 to-cyan-500",
      loading: contentLoading,
    },
    {
      label: "Total Sales",
      value: totalSales,
      icon: ShoppingBag,
      gradient: "from-purple-500 to-pink-500",
      loading: contentLoading,
    },
    {
      label: "Average Price",
      value: `${formatEther(averagePrice)} ETH`,
      icon: TrendingUp,
      gradient: "from-orange-500 to-red-500",
      loading: contentLoading,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${stat.gradient} p-[1px]`}
            >
              <div className="bg-gray-900 rounded-xl p-6 h-full">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`p-3 rounded-lg bg-gradient-to-br ${stat.gradient} bg-opacity-20`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  {stat.loading && (
                    <Loader className="w-4 h-4 text-gray-400 animate-spin" />
                  )}
                </div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-white">
                  {stat.loading ? "..." : stat.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Withdraw Button */}
      {earnings && earnings > 0n && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (earnings && earnings > 0n) {
                withdraw?.();
              } else {
                alert("No earnings to withdraw");
              }
            }}
            disabled={
              isWithdrawing || !withdraw || !earnings || earnings === 0n
            }
            className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 flex items-center gap-3 transition-all disabled:cursor-not-allowed"
          >
            {isWithdrawing ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Withdrawing...
              </>
            ) : withdrawSuccess ? (
              <>
                <DollarSign className="w-5 h-5" />
                Withdrawn Successfully!
              </>
            ) : (
              <>
                <DollarSign className="w-5 h-5" />
                Withdraw Earnings ({formatEther(earnings)} ETH)
              </>
            )}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

export default DashboardStats;
