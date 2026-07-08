import React, { useState, useEffect, useMemo } from "react";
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
  useContractReads,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import { formatEther } from "../utils/formatters";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

const DashboardStats = () => {
  const { address } = useAccount();
  const [animatedEarnings, setAnimatedEarnings] = useState(0);

  // Fetch creator earnings from ContentMarketplace
  const { data: earnings, isLoading: earningsLoading } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "creatorEarnings",
    args: [address],
    watch: true,
  });

  // Fetch creator earnings from LicenseManager
  const { data: licenseManagerEarnings, isLoading: lmEarningsLoading } =
    useContractRead({
      address: LICENSE_MANAGER_ADDRESS,
      abi: LicenseManagerABI,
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

  // Fetch total license count from LicenseManager
  const { data: totalLicenseCount } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "licenseCount",
    watch: true,
  });

  // Fetch all licenses from LicenseManager
  const allLicensesContracts = useMemo(() => {
    if (!totalLicenseCount) return [];

    const count = Math.min(Number(totalLicenseCount), 100); // Limit to prevent overload
    const reads = [];

    for (let i = 1; i <= count; i++) {
      reads.push({
        address: LICENSE_MANAGER_ADDRESS,
        abi: LicenseManagerABI,
        functionName: "licenses",
        args: [i],
      });
    }

    return reads;
  }, [totalLicenseCount]);

  const { data: allLicensesData } = useContractReads({
    contracts: allLicensesContracts,
    watch: true,
    enabled: allLicensesContracts.length > 0,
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

  // Calculate total sales from ContentMarketplace
  const contentMarketplaceSales =
    creatorContent?.reduce(
      (sum, content) => sum + Number(content.totalSales),
      0
    ) || 0;

  // Calculate total sales from LicenseManager
  const licenseManagerSales = useMemo(() => {
    if (!allLicensesData || !creatorContent) return 0;

    // Create a set of user's content IDs for quick lookup
    const userContentIds = new Set(
      creatorContent.map((content) => content.id.toString())
    );

    let salesCount = 0;

    allLicensesData.forEach((licenseResult) => {
      if (!licenseResult?.result) return;

      const licenseArray = licenseResult.result;

      // License struct returned as array:
      // [0] licenseId, [1] contentId, [2] buyer, [3] duration,
      // [4] purchaseDate, [5] expirationDate, [6] price, [7] isActive, [8] renewalCount
      if (!Array.isArray(licenseArray) || licenseArray.length < 9) return;

      const license = {
        contentId: licenseArray[1],
        buyer: licenseArray[2],
        isActive: licenseArray[7],
      };

      const contentIdStr = license.contentId?.toString();
      if (!contentIdStr) return;

      // Count if this is user's content, not self-purchase, and active
      const isUserContent = userContentIds.has(contentIdStr);
      const isNotSelfPurchase =
        license.buyer?.toLowerCase() !== address?.toLowerCase();

      if (isUserContent && isNotSelfPurchase && license.isActive) {
        salesCount++;
      }
    });

    return salesCount;
  }, [allLicensesData, creatorContent, address]);

  // Combined total sales
  const totalSales = contentMarketplaceSales + licenseManagerSales;

  // Combined total earnings
  const totalEarnings = useMemo(() => {
    const cmEarnings = earnings || 0n;
    const lmEarnings = licenseManagerEarnings || 0n;
    return cmEarnings + lmEarnings;
  }, [earnings, licenseManagerEarnings]);

  const averagePrice =
    totalContent > 0
      ? creatorContent.reduce(
          (sum, content) => sum + content.price,
          0n // BigInt zero
        ) / BigInt(totalContent)
      : 0n;

  // Animate earnings counter
  useEffect(() => {
    if (totalEarnings) {
      const target = parseFloat(formatEther(totalEarnings));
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
  }, [totalEarnings]);

  const stats = [
    {
      label: "Total Earnings",
      value: `${animatedEarnings.toFixed(4)} ETH`,
      icon: DollarSign,
      gradient: "from-green-500 to-emerald-500",
      loading: earningsLoading || lmEarningsLoading,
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
      {totalEarnings && totalEarnings > 0n && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (totalEarnings && totalEarnings > 0n) {
                withdraw?.();
              } else {
                alert("No earnings to withdraw");
              }
            }}
            disabled={
              isWithdrawing ||
              !withdraw ||
              !totalEarnings ||
              totalEarnings === 0n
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
                Withdraw Earnings ({formatEther(totalEarnings)} ETH)
              </>
            )}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

export default DashboardStats;
