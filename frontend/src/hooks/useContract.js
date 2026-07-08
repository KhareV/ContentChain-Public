import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

/**
 * Hook for uploading content to the marketplace
 */
export const useUploadContent = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "uploadContent",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    uploadContent: write,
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
export const usePurchaseLicense = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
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
 * Hook for withdrawing creator earnings
 */
export const useWithdraw = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "withdraw",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    withdraw: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for getting creator's content
 */
export const useGetCreatorContent = (address) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "getCreatorContent",
    args: [address],
    enabled: !!address,
    watch: true,
  });

  return {
    content: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for toggling content status
 */
export const useToggleContentStatus = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "toggleContentStatus",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    toggleStatus: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for checking if user has a license
 */
export const useCheckLicense = (contentId, userAddress) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "hasLicense",
    args: [contentId, userAddress],
    enabled: !!contentId && !!userAddress,
    watch: true,
  });

  return {
    hasLicense: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for getting creator earnings
 */
export const useCreatorEarnings = (address) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "creatorEarnings",
    args: [address],
    enabled: !!address,
    watch: true,
  });

  return {
    earnings: data,
    isLoading,
    isError,
    error,
  };
};
