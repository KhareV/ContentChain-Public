import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";
import { useState, useEffect } from "react";

// Import after deployment - update with actual addresses
const CONTENT_NFT_ADDRESS = import.meta.env.VITE_CONTENT_NFT_ADDRESS || "";

// Import ABI after deployment
let ContentNFTABI = [];
try {
  const module = await import("../contracts/ContentNFT.js");
  ContentNFTABI = module.default.abi;
} catch (e) {
  console.warn("ContentNFT ABI not found. Deploy contracts first.");
}

/**
 * Hook for minting content NFTs
 */
export const useMintContentNFT = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "mintContent",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    mintContent: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for updating content listing
 */
export const useUpdateListing = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "updateListing",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    updateListing: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for getting creator's tokens
 */
export const useCreatorTokens = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "getCreatorTokens",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!CONTENT_NFT_ADDRESS,
    watch: true,
  });

  return {
    tokens: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting all listed content
 */
export const useAllListedContent = () => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "getAllListedContent",
    enabled: !!CONTENT_NFT_ADDRESS,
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
 * Hook for getting content metadata
 */
export const useContentMetadata = (tokenId) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "getContentMetadata",
    args: [tokenId],
    enabled: !!tokenId && !!CONTENT_NFT_ADDRESS,
    watch: true,
  });

  return {
    metadata: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for checking if content is duplicate
 */
export const useCheckDuplicate = (contentHash) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "isContentDuplicate",
    args: [contentHash],
    enabled: !!contentHash && !!CONTENT_NFT_ADDRESS,
  });

  return {
    isDuplicate: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for getting total tokens minted
 */
export const useTotalTokens = () => {
  const { data, isLoading, isError, error } = useContractRead({
    address: CONTENT_NFT_ADDRESS,
    abi: ContentNFTABI,
    functionName: "getTotalTokens",
    enabled: !!CONTENT_NFT_ADDRESS,
    watch: true,
  });

  return {
    totalTokens: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Combined hook for content NFT operations
 */
export const useContentNFT = () => {
  const mint = useMintContentNFT();
  const update = useUpdateListing();
  const totalTokens = useTotalTokens();

  return {
    mint,
    update,
    totalTokens,
    contractAddress: CONTENT_NFT_ADDRESS,
  };
};

export default {
  useMintContentNFT,
  useUpdateListing,
  useCreatorTokens,
  useAllListedContent,
  useContentMetadata,
  useCheckDuplicate,
  useTotalTokens,
  useContentNFT,
};
