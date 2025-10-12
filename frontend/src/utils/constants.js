// IPFS Gateways (with fallbacks)
export const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/", // IPFS.io public gateway
  "https://cloudflare-ipfs.com/ipfs/", // Cloudflare gateway
  "https://dweb.link/ipfs/", // Protocol Labs gateway
  "https://gateway.pinata.cloud/ipfs/", // Pinata public (rate limited)
];

// Primary gateway (can be changed to dedicated Pinata gateway)
export const PINATA_GATEWAY = IPFS_GATEWAYS[0];

// License Types with colors and descriptions
export const LICENSE_TYPES = [
  {
    id: 0,
    name: "PERSONAL",
    label: "Personal Use",
    color: "blue",
    bgColor: "bg-blue-500/20",
    textColor: "text-blue-300",
    borderColor: "border-blue-500/30",
    description: "For personal, non-commercial use only",
  },
  {
    id: 1,
    name: "COMMERCIAL",
    label: "Commercial Use",
    color: "green",
    bgColor: "bg-green-500/20",
    textColor: "text-green-300",
    borderColor: "border-green-500/30",
    description: "For commercial projects and business use",
  },
  {
    id: 2,
    name: "EXCLUSIVE",
    label: "Exclusive Rights",
    color: "purple",
    bgColor: "bg-purple-500/20",
    textColor: "text-purple-300",
    borderColor: "border-purple-500/30",
    description: "Exclusive ownership and usage rights",
  },
];

// Network Names
export const NETWORK_NAMES = {
  1: "Ethereum Mainnet",
  5: "Goerli Testnet",
  11155111: "Sepolia Testnet",
  31337: "Localhost",
  137: "Polygon Mainnet",
  80001: "Mumbai Testnet",
};

// Supported Networks
export const SUPPORTED_CHAINS = [31337, 11155111]; // Localhost and Sepolia

// Platform Fee
export const PLATFORM_FEE_PERCENTAGE = 10;

// File Upload Limits
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/wav",
  "application/pdf",
];

// API Endpoints
export const API_BASE_URL = "http://localhost:3001";
export const API_ENDPOINTS = {
  UPLOAD: "/api/upload",
  HEALTH: "/api/health",
  CONTENT: "/api/content",
};

// Transaction Statuses
export const TX_STATUS = {
  IDLE: "idle",
  PENDING: "pending",
  SUCCESS: "success",
  ERROR: "error",
};

// Pagination
export const ITEMS_PER_PAGE = 12;

// Date Formats
export const DATE_FORMAT = "MMM DD, YYYY";
export const DATETIME_FORMAT = "MMM DD, YYYY HH:mm";

// Chart Colors
export const CHART_COLORS = {
  primary: "#A855F7",
  secondary: "#EC4899",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",
};

// Social Links
export const SOCIAL_LINKS = {
  twitter: "https://twitter.com",
  github: "https://github.com",
  discord: "https://discord.com",
  telegram: "https://telegram.org",
};

// External Links
export const EXTERNAL_LINKS = {
  docs: "https://docs.contentchain.io",
  faucet: "https://sepoliafaucet.com",
  alchemy: "https://alchemy.com",
  pinata: "https://pinata.cloud",
  metamask: "https://metamask.io",
};

// Error Messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: "Please connect your wallet first",
  NETWORK_NOT_SUPPORTED: "Please switch to a supported network",
  INSUFFICIENT_FUNDS: "Insufficient funds for this transaction",
  TRANSACTION_REJECTED: "Transaction was rejected",
  UPLOAD_FAILED: "Failed to upload content",
  INVALID_INPUT: "Please check your input and try again",
};

// Success Messages
export const SUCCESS_MESSAGES = {
  CONTENT_UPLOADED: "Content uploaded successfully!",
  LICENSE_PURCHASED: "License purchased successfully!",
  WITHDRAWAL_SUCCESS: "Withdrawal completed successfully!",
  STATUS_UPDATED: "Content status updated successfully!",
};
