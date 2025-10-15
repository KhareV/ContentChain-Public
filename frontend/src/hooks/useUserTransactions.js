import { useState, useEffect, useMemo } from "react";
import { useContractRead, useContractReads } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

/**
 * Hook to fetch all transactions (purchases and sales) for a user
 * @param {string} userAddress - The user's wallet address
 * @returns {object} - Contains transactions array, loading state, and stats
 */
export const useUserTransactions = (userAddress) => {
  const [transactions, setTransactions] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch user's created content for sales
  const { data: creatorContent, isLoading: creatorLoading } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getCreatorContent",
    args: [userAddress],
    watch: true,
    enabled: !!userAddress,
  });

  // Fetch total content count to check purchases
  const { data: contentCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "contentCount",
    watch: true,
    enabled: !!userAddress,
  });

  // Create contract reads to check hasLicense for all content
  const purchaseContracts = useMemo(() => {
    if (!contentCount || !userAddress) return [];

    const count = Number(contentCount);
    const reads = [];

    for (let i = 1; i <= count; i++) {
      // Check if user has license (means they purchased it)
      reads.push({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "hasLicense",
        args: [i, userAddress],
      });
      // Get content details
      reads.push({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "getContent",
        args: [i],
      });
    }

    return reads;
  }, [contentCount, userAddress]);

  // Fetch purchase data
  const { data: purchaseData, isLoading: purchaseLoading } = useContractReads({
    contracts: purchaseContracts,
    enabled: purchaseContracts.length > 0,
    watch: true,
  });

  // Process all transactions
  useEffect(() => {
    if (!userAddress) {
      setTransactions([]);
      return;
    }

    setIsProcessing(true);
    const txs = [];

    // Process purchases
    if (purchaseData && contentCount) {
      const count = Number(contentCount);

      for (let i = 0; i < count; i++) {
        const hasLicenseIndex = i * 2;
        const contentIndex = i * 2 + 1;

        const hasLicense = purchaseData[hasLicenseIndex]?.result;
        const content = purchaseData[contentIndex]?.result;

        // If user has license and it's not their own content, it's a purchase
        if (
          hasLicense &&
          content &&
          content.creator?.toLowerCase() !== userAddress.toLowerCase()
        ) {
          txs.push({
            id: `purchase-${content.id}`,
            type: "purchase",
            contentId: content.id,
            contentTitle: content.title,
            amount: content.price,
            date: new Date(Number(content.createdAt) * 1000), // Using creation date as placeholder
            from: userAddress,
            to: content.creator,
            status: "completed",
          });
        }
      }
    }

    // Process sales (content created by user that has sales)
    if (creatorContent) {
      creatorContent.forEach((content) => {
        const salesCount = Number(content.totalSales);
        if (salesCount > 0) {
          // Create a transaction entry for the aggregated sales
          // In a real implementation, you'd fetch individual sale events
          txs.push({
            id: `sale-${content.id}`,
            type: "sale",
            contentId: content.id,
            contentTitle: content.title,
            amount: content.price,
            totalSales: salesCount,
            date: new Date(Number(content.createdAt) * 1000),
            from: "buyers", // Placeholder
            to: userAddress,
            status: "completed",
          });
        }
      });
    }

    // Sort by date (newest first)
    txs.sort((a, b) => b.date - a.date);

    setTransactions(txs);
    setIsProcessing(false);
  }, [purchaseData, creatorContent, contentCount, userAddress]);

  // Calculate statistics
  const stats = useMemo(() => {
    const sales = transactions.filter((tx) => tx.type === "sale");
    const purchases = transactions.filter((tx) => tx.type === "purchase");

    const totalRevenue = sales.reduce((sum, tx) => {
      // Multiply by totalSales if it exists (aggregated sales)
      const multiplier = BigInt(tx.totalSales || 1);
      return sum + tx.amount * multiplier;
    }, 0n);

    const totalSpent = purchases.reduce((sum, tx) => sum + tx.amount, 0n);

    return {
      totalTransactions: transactions.length,
      totalSales: sales.reduce((sum, tx) => sum + (tx.totalSales || 1), 0),
      totalPurchases: purchases.length,
      totalRevenue,
      totalSpent,
    };
  }, [transactions]);

  return {
    transactions,
    stats,
    isLoading: creatorLoading || purchaseLoading || isProcessing,
    isError: false,
  };
};
