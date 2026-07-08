import { useState, useEffect, useMemo } from "react";
import { useContractRead, useContractReads } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

/**
 * Hook to fetch all transactions (purchases and sales) for a user
 * Includes transactions from both ContentMarketplace and LicenseManager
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

  // Fetch LicenseManager purchases by this user
  const { data: licenseManagerLicenses, isLoading: licenseManagerLoading } =
    useContractRead({
      address: LICENSE_MANAGER_ADDRESS,
      abi: LicenseManagerABI,
      functionName: "getUserLicenses",
      args: [userAddress],
      watch: true,
      enabled: !!userAddress,
    });

  // Fetch total license count to check for sales from LicenseManager
  const { data: totalLicenseCount } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "licenseCount",
    watch: true,
    enabled: !!userAddress,
  });

  // Fetch all licenses to find sales for creator's content
  const allLicensesContracts = useMemo(() => {
    if (!totalLicenseCount) return [];

    const count = Number(totalLicenseCount);
    const reads = [];

    // Fetch each license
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

  // Fetch all licenses data
  const { data: allLicensesData, isLoading: allLicensesLoading } =
    useContractReads({
      contracts: allLicensesContracts,
      enabled:
        allLicensesContracts.length > 0 && allLicensesContracts.length < 100, // Limit to prevent too many calls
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

    // Create a map of contentId -> content for quick lookup
    const contentMap = new Map();
    if (purchaseData && contentCount) {
      const count = Number(contentCount);
      for (let i = 0; i < count; i++) {
        const contentIndex = i * 2 + 1;
        const content = purchaseData[contentIndex]?.result;
        if (content) {
          contentMap.set(content.id.toString(), content);
        }
      }
    }

    // Process purchases from ContentMarketplace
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
            id: `marketplace-purchase-${content.id}`,
            type: "purchase",
            source: "ContentMarketplace",
            licenseType: "Perpetual",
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

    // Process purchases from LicenseManager
    if (licenseManagerLicenses) {
      licenseManagerLicenses.forEach((license) => {
        // Skip if license data is invalid
        if (!license || !license.contentId || !license.licenseId) return;

        const licenseTypeLabels = {
          0: "Perpetual",
          1: "1 Month",
          2: "3 Months",
          3: "6 Months",
          4: "1 Year",
        };

        const expirationDate = Number(license.expirationDate || 0);
        const isPerpetual = expirationDate === 0;
        const now = Math.floor(Date.now() / 1000);
        const isExpired = !isPerpetual && now > expirationDate;

        // Get content details from the map
        const contentIdStr = license.contentId?.toString() || "0";
        const content = contentMap.get(contentIdStr);
        const contentTitle = content?.title || `Content #${contentIdStr}`;

        txs.push({
          id: `licensemanager-${license.licenseId?.toString() || Date.now()}`,
          type: "purchase",
          source: "LicenseManager",
          licenseType: licenseTypeLabels[Number(license.duration)] || "Unknown",
          contentId: license.contentId,
          contentTitle: contentTitle,
          amount: license.price || 0n,
          date: new Date(Number(license.purchaseDate || 0) * 1000),
          expirationDate: isPerpetual ? null : new Date(expirationDate * 1000),
          isExpired,
          renewalCount: Number(license.renewalCount || 0),
          from: userAddress,
          to: content?.creator || "creator",
          status: isExpired ? "expired" : "active",
        });
      });
    }

    // Process sales (content created by user that has sales from ContentMarketplace)
    if (creatorContent) {
      creatorContent.forEach((content) => {
        const salesCount = Number(content.totalSales);
        if (salesCount > 0) {
          // Create a transaction entry for the aggregated sales
          // In a real implementation, you'd fetch individual sale events
          txs.push({
            id: `sale-marketplace-${content.id}`,
            type: "sale",
            source: "ContentMarketplace",
            licenseType: "Perpetual",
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

    // Process sales from LicenseManager (licenses purchased for creator's content)
    if (allLicensesData && creatorContent) {
      console.log("🔍 Processing LicenseManager sales...");
      console.log("Total licenses fetched:", allLicensesData.length);
      console.log("Creator content count:", creatorContent.length);

      // Create a set of content IDs owned by this user
      const userContentIds = new Set(
        creatorContent.map((content) => content.id.toString())
      );
      console.log("User's content IDs:", Array.from(userContentIds));

      // Group licenses by content ID for creator's content
      const licensesByContent = new Map();

      allLicensesData.forEach((licenseResult, index) => {
        if (!licenseResult?.result) {
          console.log(`License ${index}: No result`);
          return;
        }

        const licenseArray = licenseResult.result;

        // License struct returned as array:
        // [0] licenseId, [1] contentId, [2] buyer, [3] duration,
        // [4] purchaseDate, [5] expirationDate, [6] price, [7] isActive, [8] renewalCount
        if (!Array.isArray(licenseArray) || licenseArray.length < 9) {
          console.log(`License ${index}: Invalid array structure`);
          return;
        }

        // Parse the license from array format
        const license = {
          licenseId: licenseArray[0],
          contentId: licenseArray[1],
          buyer: licenseArray[2],
          duration: licenseArray[3],
          purchaseDate: licenseArray[4],
          expirationDate: licenseArray[5],
          price: licenseArray[6],
          isActive: licenseArray[7],
          renewalCount: licenseArray[8],
        };

        const contentIdStr = license.contentId.toString();
        console.log(
          `License ${index}: contentId=${contentIdStr}, buyer=${license.buyer}, isActive=${license.isActive}`
        );

        // Check if this license is for content created by the user
        // and the buyer is not the creator themselves
        const isUserContent = userContentIds.has(contentIdStr);
        const isNotSelfPurchase =
          license.buyer?.toLowerCase() !== userAddress.toLowerCase();

        console.log(`  - Is user's content: ${isUserContent}`);
        console.log(`  - Is not self-purchase: ${isNotSelfPurchase}`);
        console.log(`  - Is active: ${license.isActive}`);

        if (isUserContent && isNotSelfPurchase && license.isActive) {
          console.log(`  ✅ Adding to sales for content ${contentIdStr}`);
          if (!licensesByContent.has(contentIdStr)) {
            licensesByContent.set(contentIdStr, []);
          }
          licensesByContent.get(contentIdStr).push(license);
        }
      });

      console.log("Licenses grouped by content:", licensesByContent.size);

      // Create sale transactions for LicenseManager sales
      licensesByContent.forEach((licenses, contentIdStr) => {
        console.log(
          `Creating sales transactions for content ${contentIdStr}, ${licenses.length} licenses`
        );

        const content = contentMap.get(contentIdStr);
        const contentTitle = content?.title || `Content #${contentIdStr}`;

        // Group by license type for better display
        const licenseTypeGroups = {};
        licenses.forEach((license) => {
          const duration = Number(license.duration);
          if (!licenseTypeGroups[duration]) {
            licenseTypeGroups[duration] = [];
          }
          licenseTypeGroups[duration].push(license);
        });

        console.log(
          `License type groups:`,
          Object.keys(licenseTypeGroups).map(
            (d) => `${d}: ${licenseTypeGroups[d].length}`
          )
        );

        // Create a transaction for each license type group
        Object.entries(licenseTypeGroups).forEach(
          ([duration, groupLicenses]) => {
            const licenseTypeLabels = {
              0: "Perpetual",
              1: "1 Month",
              2: "3 Months",
              3: "6 Months",
              4: "1 Year",
            };

            // Use the most recent purchase date
            const mostRecentLicense = groupLicenses.reduce(
              (latest, current) => {
                return Number(current.purchaseDate) >
                  Number(latest.purchaseDate)
                  ? current
                  : latest;
              }
            );

            // Ensure contentId is valid before creating transaction
            const contentIdBigInt = content?.id || BigInt(contentIdStr);

            const saleTx = {
              id: `sale-licensemanager-${contentIdStr}-${duration}`,
              type: "sale",
              source: "LicenseManager",
              licenseType: licenseTypeLabels[duration] || "Unknown",
              contentId: contentIdBigInt,
              contentTitle: contentTitle,
              amount: mostRecentLicense.price || 0n,
              totalSales: groupLicenses.length,
              date: new Date(Number(mostRecentLicense.purchaseDate) * 1000),
              from: "buyers",
              to: userAddress,
              status: "completed",
            };

            console.log(`✅ Adding sale transaction:`, saleTx);
            txs.push(saleTx);
          }
        );
      });

      console.log(
        `Total LicenseManager sale transactions added: ${licensesByContent.size}`
      );
    }

    // Sort by date (newest first)
    txs.sort((a, b) => b.date - a.date);

    setTransactions(txs);
    setIsProcessing(false);
  }, [
    purchaseData,
    creatorContent,
    contentCount,
    userAddress,
    licenseManagerLicenses,
    allLicensesData,
  ]);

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
    isLoading:
      creatorLoading ||
      purchaseLoading ||
      licenseManagerLoading ||
      allLicensesLoading ||
      isProcessing,
    isError: false,
  };
};
