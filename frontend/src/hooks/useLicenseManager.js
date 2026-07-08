import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";

// Import after deployment
const LICENSE_MANAGER_ADDRESS =
  import.meta.env.VITE_LICENSE_MANAGER_ADDRESS || "";

let LicenseManagerABI = [];
try {
  const module = await import("../contracts/LicenseManager.js");
  LicenseManagerABI = module.default.abi;
} catch (e) {
  console.warn("LicenseManager ABI not found. Deploy contracts first.");
}

// License duration enum
export const LicenseDuration = {
  PERPETUAL: 0,
  ONE_MONTH: 1,
  THREE_MONTHS: 2,
  SIX_MONTHS: 3,
  ONE_YEAR: 4,
};

/**
 * Hook for registering content with license pricing
 */
export const useRegisterContent = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "registerContent",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    registerContent: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for purchasing a license
 */
export const usePurchaseLicenseEnhanced = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "purchaseLicense",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    purchaseLicense: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for renewing a license
 */
export const useRenewLicense = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "renewLicense",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    renewLicense: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for updating content pricing
 */
export const useUpdatePricing = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "updatePricing",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    updatePricing: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for checking if user has active license
 */
export const useHasActiveLicense = (contentId, userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "hasActiveLicense",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    hasLicense: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting user's licenses
 */
export const useUserLicensesEnhanced = (userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getUserLicenses",
    args: [userAddress],
    enabled: !!userAddress && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    licenses: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting active licenses only
 */
export const useActiveLicenses = (userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getActiveLicenses",
    args: [userAddress],
    enabled: !!userAddress && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    activeLicenses: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting license details
 */
export const useLicenseDetails = (licenseId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getLicense",
    args: [licenseId],
    enabled: !!licenseId && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    license: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting content pricing
 */
export const useContentPricing = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getContentPricing",
    args: [contentId],
    enabled: !!contentId && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    pricing: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting creator earnings
 */
export const useCreatorEarningsEnhanced = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "creatorEarnings",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!LICENSE_MANAGER_ADDRESS,
    watch: true,
  });

  return {
    earnings: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for withdrawing earnings
 */
export const useWithdrawEarnings = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "withdrawEarnings",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    withdrawEarnings: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Utility function to check if license is expired
 */
export const isLicenseExpired = (license) => {
  if (!license) return true;
  if (license.duration === LicenseDuration.PERPETUAL) return false;

  const now = Math.floor(Date.now() / 1000);
  return now > license.expirationDate;
};

/**
 * Utility function to get license duration name
 */
export const getLicenseDurationName = (duration) => {
  const names = {
    [LicenseDuration.PERPETUAL]: "Perpetual",
    [LicenseDuration.ONE_MONTH]: "1 Month",
    [LicenseDuration.THREE_MONTHS]: "3 Months",
    [LicenseDuration.SIX_MONTHS]: "6 Months",
    [LicenseDuration.ONE_YEAR]: "1 Year",
  };
  return names[duration] || "Unknown";
};

/**
 * Combined hook for license management
 */
export const useLicenseManager = () => {
  const register = useRegisterContent();
  const purchase = usePurchaseLicenseEnhanced();
  const renew = useRenewLicense();
  const updatePrice = useUpdatePricing();
  const withdraw = useWithdrawEarnings();

  return {
    register,
    purchase,
    renew,
    updatePrice,
    withdraw,
    contractAddress: LICENSE_MANAGER_ADDRESS,
  };
};

export default {
  useRegisterContent,
  usePurchaseLicenseEnhanced,
  useRenewLicense,
  useUpdatePricing,
  useHasActiveLicense,
  useUserLicensesEnhanced,
  useActiveLicenses,
  useLicenseDetails,
  useContentPricing,
  useCreatorEarningsEnhanced,
  useWithdrawEarnings,
  useLicenseManager,
  LicenseDuration,
  isLicenseExpired,
  getLicenseDurationName,
};
