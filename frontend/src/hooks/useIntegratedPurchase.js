import { useState } from "react";
import {
  useContractWrite,
  useWaitForTransaction,
  useAccount,
  useContractRead,
} from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";
import { useNotificationStore } from "./useNotificationStore";
import { incrementLicenseManagerSales } from "./useCombinedSales";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

/**
 * Integrated purchase hook that handles both ContentMarketplace and LicenseManager
 * Features:
 * - Perpetual license via ContentMarketplace (backward compatible)
 * - Time-limited licenses via LicenseManager (0=PERPETUAL, 1=ONE_MONTH, etc.)
 * - Unified royalty distribution
 * - Ownership tracking in both contracts
 */
export const useIntegratedPurchase = () => {
  const { address } = useAccount();
  const { addNotification } = useNotificationStore();
  const [purchaseState, setPurchaseState] = useState({
    step: "idle", // 'idle' | 'marketplace' | 'licenseManager' | 'complete' | 'error'
    error: null,
    marketplaceTxHash: null,
    licenseManagerTxHash: null,
  });

  // ContentMarketplace purchase (perpetual license)
  const {
    write: purchaseMarketplace,
    data: marketplaceData,
    error: marketplaceError,
  } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "purchaseLicense",
  });

  const { isLoading: isMarketplaceLoading, isSuccess: isMarketplaceSuccess } =
    useWaitForTransaction({
      hash: marketplaceData?.hash,
      onSuccess: (data) => {
        setPurchaseState((prev) => ({
          ...prev,
          step: "complete",
          marketplaceTxHash: data.transactionHash,
        }));
        addNotification({
          type: "success",
          title: "Purchase Successful!",
          message: "Perpetual license acquired via ContentMarketplace",
        });
      },
      onError: (error) => {
        setPurchaseState((prev) => ({
          ...prev,
          step: "error",
          error: error.message,
        }));
        addNotification({
          type: "error",
          title: "Purchase Failed",
          message: error.message,
        });
      },
    });

  // LicenseManager purchase (time-limited licenses)
  const {
    write: purchaseLicenseManager,
    data: licenseManagerData,
    error: licenseManagerError,
  } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "purchaseLicense",
  });

  // Track contentId for this purchase to increment sales count
  const [currentContentId, setCurrentContentId] = useState(null);

  const {
    isLoading: isLicenseManagerLoading,
    isSuccess: isLicenseManagerSuccess,
  } = useWaitForTransaction({
    hash: licenseManagerData?.hash,
    onSuccess: (data) => {
      // Increment the cached sales count for this content
      if (currentContentId) {
        incrementLicenseManagerSales(currentContentId);
      }

      setPurchaseState((prev) => ({
        ...prev,
        step: "complete",
        licenseManagerTxHash: data.transactionHash,
      }));
      addNotification({
        type: "success",
        title: "License Purchased!",
        message: "Time-limited license acquired via LicenseManager",
      });
    },
    onError: (error) => {
      setPurchaseState((prev) => ({
        ...prev,
        step: "error",
        error: error.message,
      }));
      addNotification({
        type: "error",
        title: "License Purchase Failed",
        message: error.message,
      });
    },
  });

  /**
   * Purchase perpetual license via ContentMarketplace
   * @param {string} contentId - Content ID
   * @param {bigint} price - Price in wei
   */
  const purchasePerpetual = async (contentId, price) => {
    try {
      setPurchaseState({
        step: "marketplace",
        error: null,
        marketplaceTxHash: null,
        licenseManagerTxHash: null,
      });

      purchaseMarketplace?.({
        args: [contentId],
        value: price,
      });
    } catch (error) {
      setPurchaseState({
        step: "error",
        error: error.message,
        marketplaceTxHash: null,
        licenseManagerTxHash: null,
      });
    }
  };

  /**
   * Purchase time-limited license via LicenseManager
   * @param {string} contentId - Content ID
   * @param {number} duration - License duration (0=PERPETUAL, 1=ONE_MONTH, 2=THREE_MONTHS, 3=SIX_MONTHS, 4=ONE_YEAR)
   * @param {bigint} price - Price in wei
   */
  const purchaseTimeLimited = async (contentId, duration, price) => {
    try {
      // Store contentId to increment sales count on success
      setCurrentContentId(contentId);

      setPurchaseState({
        step: "licenseManager",
        error: null,
        marketplaceTxHash: null,
        licenseManagerTxHash: null,
      });

      purchaseLicenseManager?.({
        args: [contentId, duration],
        value: price,
      });
    } catch (error) {
      setPurchaseState({
        step: "error",
        error: error.message,
        marketplaceTxHash: null,
        licenseManagerTxHash: null,
      });
    }
  };

  /**
   * Unified purchase function that routes to appropriate contract
   * @param {Object} params - Purchase parameters
   * @param {string} params.contentId - Content ID
   * @param {bigint} params.price - Price in wei
   * @param {number} params.duration - Optional: License duration for LicenseManager (undefined = perpetual via Marketplace)
   */
  const purchase = async ({ contentId, price, duration }) => {
    if (!address) {
      addNotification({
        type: "error",
        title: "Wallet Not Connected",
        message: "Please connect your wallet to purchase",
      });
      return;
    }

    // If duration is undefined or 0 (PERPETUAL), use ContentMarketplace
    // Otherwise use LicenseManager for time-limited licenses
    if (duration === undefined) {
      await purchasePerpetual(contentId, price);
    } else {
      await purchaseTimeLimited(contentId, duration, price);
    }
  };

  const reset = () => {
    setPurchaseState({
      step: "idle",
      error: null,
      marketplaceTxHash: null,
      licenseManagerTxHash: null,
    });
  };

  return {
    purchase,
    purchasePerpetual,
    purchaseTimeLimited,
    reset,
    state: purchaseState,
    isLoading: isMarketplaceLoading || isLicenseManagerLoading,
    isSuccess: isMarketplaceSuccess || isLicenseManagerSuccess,
    error: marketplaceError || licenseManagerError,
  };
};

/**
 * Hook to check ownership across both contracts
 */
export const useOwnershipCheck = (contentId, userAddress) => {
  const { data: hasMarketplaceLicense } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "hasLicense",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress,
    watch: true,
  });

  const { data: hasLicenseManagerLicense } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "hasActiveLicense",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress,
    watch: true,
  });

  return {
    hasLicense: hasMarketplaceLicense || hasLicenseManagerLicense,
    hasMarketplaceLicense,
    hasLicenseManagerLicense,
    isLoading:
      hasMarketplaceLicense === undefined &&
      hasLicenseManagerLicense === undefined,
  };
};

/**
 * License duration constants
 */
export const LICENSE_DURATIONS = {
  PERPETUAL: 0,
  ONE_MONTH: 1,
  THREE_MONTHS: 2,
  SIX_MONTHS: 3,
  ONE_YEAR: 4,
};

export const LICENSE_DURATION_LABELS = {
  0: "Perpetual",
  1: "1 Month",
  2: "3 Months",
  3: "6 Months",
  4: "1 Year",
};

export const LICENSE_DURATION_DESCRIPTIONS = {
  0: "Lifetime access to this content",
  1: "Access for 30 days from purchase",
  2: "Access for 90 days from purchase",
  3: "Access for 180 days from purchase",
  4: "Access for 365 days from purchase",
};
