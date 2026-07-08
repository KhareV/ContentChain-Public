import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";

// Import after deployment
const CONTENT_VERIFICATION_ADDRESS =
  import.meta.env.VITE_CONTENT_VERIFICATION_ADDRESS || "";

let ContentVerificationABI = [];
try {
  const module = await import("../contracts/ContentVerification.js");
  ContentVerificationABI = module.default.abi;
} catch (e) {
  console.warn("ContentVerification ABI not found. Deploy contracts first.");
}

// Verification levels
export const VerificationLevel = {
  UNVERIFIED: 0,
  BASIC: 1,
  VERIFIED: 2,
  PREMIUM: 3,
};

/**
 * Hook for registering content
 */
export const useRegisterContentVerification = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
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
 * Hook for flagging content
 */
export const useFlagContent = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "flagContent",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    flagContent: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for requesting creator verification
 */
export const useRequestVerification = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "requestVerification",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    requestVerification: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for checking duplicate content
 */
export const useCheckDuplicateContent = (contentHash) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "checkDuplicate",
    args: [contentHash],
    enabled: !!contentHash && !!CONTENT_VERIFICATION_ADDRESS,
  });

  return {
    duplicateInfo: data,
    isDuplicate: data?.[0],
    originalContentId: data?.[1],
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for getting creator verification status
 */
export const useCreatorVerification = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getCreatorVerification",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    verification: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for checking if creator is verified
 */
export const useIsCreatorVerified = (creatorAddress) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "isCreatorVerified",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    isVerified: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for getting content record
 */
export const useContentRecord = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getContentRecord",
    args: [contentId],
    enabled: !!contentId && !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    record: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting creator's content
 */
export const useCreatorContentRecords = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getCreatorContent",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    contentIds: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting content reports
 */
export const useContentReports = (contentId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getContentReports",
    args: [contentId],
    enabled: !!contentId && !!CONTENT_VERIFICATION_ADDRESS,
  });

  return {
    reports: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting pending reports (admin)
 */
export const usePendingReports = () => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getPendingReports",
    enabled: !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    reports: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting flagged content (admin)
 */
export const useFlaggedContent = () => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_VERIFICATION_ADDRESS,
    abi: ContentVerificationABI,
    functionName: "getFlaggedContent",
    enabled: !!CONTENT_VERIFICATION_ADDRESS,
    watch: true,
  });

  return {
    flaggedContent: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Utility function to get verification level name
 */
export const getVerificationLevelName = (level) => {
  const names = {
    [VerificationLevel.UNVERIFIED]: "Unverified",
    [VerificationLevel.BASIC]: "Basic",
    [VerificationLevel.VERIFIED]: "Verified",
    [VerificationLevel.PREMIUM]: "Premium",
  };
  return names[level] || "Unknown";
};

/**
 * Utility function to get verification badge
 */
export const getVerificationBadge = (level) => {
  const badges = {
    [VerificationLevel.UNVERIFIED]: null,
    [VerificationLevel.BASIC]: "🔹",
    [VerificationLevel.VERIFIED]: "✅",
    [VerificationLevel.PREMIUM]: "⭐",
  };
  return badges[level] || null;
};

/**
 * Combined hook for content verification operations
 */
export const useContentVerification = () => {
  const register = useRegisterContentVerification();
  const flag = useFlagContent();
  const requestVerif = useRequestVerification();

  return {
    register,
    flag,
    requestVerif,
    contractAddress: CONTENT_VERIFICATION_ADDRESS,
  };
};

// Aliases for backward compatibility
export const useCreatorContentCount = (creatorAddress) => {
  // Use ContentNFT contract to get creator's token count
  const CONTENT_NFT_ADDRESS = import.meta.env.VITE_CONTENT_NFT_ADDRESS;
  const ContentNFTABI = [
    {
      inputs: [{ internalType: "address", name: "_creator", type: "address" }],
      name: "getCreatorTokens",
      outputs: [{ internalType: "uint256[]", name: "", type: "uint256[]" }],
      stateMutability: "view",
      type: "function",
    },
  ];

  const { data, isLoading, isError, error } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "getCreatorTokens",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!CONTENT_NFT_ADDRESS,
    watch: true,
  });

  return {
    contentCount: data?.length || 0,
    isLoading,
    isError,
    error,
  };
};

export const useRegisterContent = useRegisterContentVerification;

export default {
  useRegisterContentVerification,
  useFlagContent,
  useRequestVerification,
  useCheckDuplicateContent,
  useCreatorVerification,
  useIsCreatorVerified,
  useContentRecord,
  useCreatorContentRecords,
  useContentReports,
  usePendingReports,
  useFlaggedContent,
  useContentVerification,
  VerificationLevel,
  getVerificationLevelName,
  getVerificationBadge,
};
