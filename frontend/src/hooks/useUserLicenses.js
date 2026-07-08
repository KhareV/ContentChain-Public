import { useMemo, useState, useEffect } from "react";
import { useContractRead, useContractReads } from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

/**
 * Hook to fetch all licenses owned by a user from both ContentMarketplace and LicenseManager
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

  // Fetch licenses from LicenseManager
  const { data: licenseManagerLicenses, isLoading: licenseManagerLoading } =
    useContractRead({
      address: LICENSE_MANAGER_ADDRESS,
      abi: LicenseManagerABI,
      functionName: "getUserLicenses",
      args: [userAddress],
      watch: true,
      enabled: !!userAddress,
    });

  // Create contract reads for all content items to check hasLicense
  // Also fetch content details for LicenseManager licenses
  const contracts = useMemo(() => {
    if (!contentCount || !userAddress) return [];

    const count = Number(contentCount);
    const reads = [];

    for (let i = 1; i <= count; i++) {
      // Check if user has license for this content in ContentMarketplace
      reads.push({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: "hasLicense",
        args: [i, userAddress],
      });
      // Get content details (needed for both sources)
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
    const licenseSet = new Set(); // Track content IDs to avoid duplicates

    // Add purchased licenses from ContentMarketplace (where hasLicense is true)
    for (let i = 0; i < count; i++) {
      const hasLicenseIndex = i * 2;
      const contentIndex = i * 2 + 1;

      const hasLicense = contractData[hasLicenseIndex]?.result;
      const content = contractData[contentIndex]?.result;

      // Only add if user has license for this content
      if (hasLicense && content) {
        const contentIdStr = content.id.toString();
        if (!licenseSet.has(contentIdStr)) {
          licenses.push({
            ...content,
            contentId: content.id,
            purchaseDate: new Date(Number(content.createdAt) * 1000),
            isOwned: false, // This is a purchased license
            source: "ContentMarketplace", // Indicate source
          });
          licenseSet.add(contentIdStr);
        }
      }
    }

    // Add licenses from LicenseManager
    if (licenseManagerLicenses && licenseManagerLicenses.length > 0) {
      licenseManagerLicenses.forEach((license) => {
        const contentIdStr = license.contentId.toString();
        const contentIdNum = Number(license.contentId);
        const now = Math.floor(Date.now() / 1000);
        const expirationDate = Number(license.expirationDate);
        const isPerpetual = expirationDate === 0;
        const isExpired = !isPerpetual && now > expirationDate;

        // Only show active licenses (perpetual or not expired)
        if (license.isActive && !isExpired) {
          // Check if already added from ContentMarketplace
          if (!licenseSet.has(contentIdStr)) {
            // Find the content details from our contract reads
            // ContentId starts at 1, array index starts at 0
            const contentArrayIndex = (contentIdNum - 1) * 2 + 1;
            const content = contractData[contentArrayIndex]?.result;

            if (content) {
              licenses.push({
                ...content,
                id: license.contentId,
                contentId: license.contentId,
                purchaseDate: new Date(Number(license.purchaseDate) * 1000),
                isOwned: false,
                source: "LicenseManager", // Indicate source
                licenseData: license, // Store full license data for expiration display
              });
              licenseSet.add(contentIdStr);
            }
          }
        }
      });
    }

    // Add creator's own content (automatic full license)
    if (creatorContent && creatorContent.length > 0) {
      creatorContent.forEach((content) => {
        const contentIdStr = content.id.toString();
        // Check if this content is already in licenses
        if (!licenseSet.has(contentIdStr)) {
          licenses.push({
            ...content,
            contentId: content.id,
            purchaseDate: new Date(Number(content.createdAt) * 1000),
            isOwned: true, // This is content created by the user
            source: "Creator", // Indicate this is owned content
          });
          licenseSet.add(contentIdStr);
        }
      });
    }

    setOwnedLicenses(licenses);
    setIsCheckingLicenses(false);
  }, [contractData, contentCount, creatorContent, licenseManagerLicenses]);

  return {
    licenses: ownedLicenses,
    isLoading: contractLoading || isCheckingLicenses || licenseManagerLoading,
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
