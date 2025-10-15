import { useMemo, useState, useEffect } from "react";
import { useContractRead, useContractReads } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

/**
 * Hook to fetch all licenses owned by a user
 * @param {string} userAddress - The user's wallet address
 * @returns {object} - Contains licenses array, loading state, and error
 */
export const useUserLicenses = (userAddress) => {
  const [ownedLicenses, setOwnedLicenses] = useState([]);
  const [isCheckingLicenses, setIsCheckingLicenses] = useState(false);

  // Fetch all content (both active and inactive to show all owned licenses)
  const { data: contentCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "contentCount",
    watch: true,
    enabled: !!userAddress,
  });

  // Fetch purchase count to get total purchases
  const { data: purchaseCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "purchaseCount",
    watch: true,
    enabled: !!userAddress,
  });

  // Fetch user's created content
  const { data: creatorContent } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getCreatorContent",
    args: [userAddress],
    watch: true,
    enabled: !!userAddress,
  });

  // Create contract reads for all content items to check hasLicense
  const contracts = useMemo(() => {
    if (!contentCount || !userAddress) return [];

    const count = Number(contentCount);
    const reads = [];

    for (let i = 1; i <= count; i++) {
      // Check if user has license for this content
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

  // Fetch all license checks and content details
  const { data: contractData, isLoading: contractLoading } = useContractReads({
    contracts,
    enabled: contracts.length > 0,
    watch: true,
  });

  // Process the results to filter owned licenses and add created content
  useEffect(() => {
    if (!contractData || !contentCount) {
      setOwnedLicenses([]);
      return;
    }

    setIsCheckingLicenses(true);
    const count = Number(contentCount);
    const licenses = [];

    // Add purchased licenses (where hasLicense is true)
    for (let i = 0; i < count; i++) {
      const hasLicenseIndex = i * 2;
      const contentIndex = i * 2 + 1;

      const hasLicense = contractData[hasLicenseIndex]?.result;
      const content = contractData[contentIndex]?.result;

      // Only add if user has license for this content
      if (hasLicense && content) {
        licenses.push({
          ...content,
          contentId: content.id,
          purchaseDate: new Date(Number(content.createdAt) * 1000),
          isOwned: false, // This is a purchased license
        });
      }
    }

    // Add creator's own content (automatic full license)
    if (creatorContent && creatorContent.length > 0) {
      creatorContent.forEach((content) => {
        // Check if this content is already in licenses (shouldn't be, but just in case)
        const exists = licenses.find((l) => l.id === content.id);
        if (!exists) {
          licenses.push({
            ...content,
            contentId: content.id,
            purchaseDate: new Date(Number(content.createdAt) * 1000),
            isOwned: true, // This is content created by the user
          });
        }
      });
    }

    setOwnedLicenses(licenses);
    setIsCheckingLicenses(false);
  }, [contractData, contentCount, creatorContent]);

  return {
    licenses: ownedLicenses,
    isLoading: contractLoading || isCheckingLicenses,
    isError: false,
    refetch: () => {},
    purchaseCount: purchaseCount ? Number(purchaseCount) : 0,
  };
};

/**
 * Hook to check if user has a specific license
 * @param {number} contentId - The content ID
 * @param {string} userAddress - The user's wallet address
 * @returns {object} - Contains hasLicense boolean and loading state
 */
export const useHasLicense = (contentId, userAddress) => {
  const { data, isLoading, isError, refetch } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "hasLicense",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress,
    watch: true,
  });

  return {
    hasLicense: data || false,
    isLoading,
    isError,
    refetch,
  };
};

/**
 * Hook to get all purchases made by a user
 * This iterates through all purchases and filters by buyer
 * @param {string} userAddress - The user's wallet address
 * @returns {object} - Contains purchases array and loading state
 */
export const useUserPurchases = (userAddress) => {
  const { data: purchaseCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "purchaseCount",
    watch: true,
    enabled: !!userAddress,
  });

  // Note: This would require fetching individual purchase records
  // Since the smart contract doesn't have a getUserPurchases function,
  // we would need to listen to events or fetch each purchase individually
  // For now, this is a placeholder
  return {
    purchases: [],
    isLoading: false,
    totalPurchases: purchaseCount ? Number(purchaseCount) : 0,
  };
};
