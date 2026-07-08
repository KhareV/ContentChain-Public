// IPFS Gateways (with fallbacks)
export const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/", // IPFS.io public gateway
  "https://cloudflare-ipfs.com/ipfs/", // Cloudflare gateway
  "https://dweb.link/ipfs/", // Protocol Labs gateway
  "https://gateway.pinata.cloud/ipfs/", // Pinata public (rate limited)
];

// Primary gateway (can be changed to dedicated Pinata gateway)
export const PINATA_GATEWAY = IPFS_GATEWAYS[0];

// Content Categories with icons and colors
export const CONTENT_CATEGORIES = [
  {
    id: "all",
    name: "All Categories",
    icon: "Grid",
    color: "purple",
    bgColor: "bg-purple-500/20",
    textColor: "text-purple-300",
    borderColor: "border-purple-500/30",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    id: "music",
    name: "Music",
    icon: "Music",
    color: "pink",
    bgColor: "bg-pink-500/20",
    textColor: "text-pink-300",
    borderColor: "border-pink-500/30",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    id: "video",
    name: "Video",
    icon: "Video",
    color: "red",
    bgColor: "bg-red-500/20",
    textColor: "text-red-300",
    borderColor: "border-red-500/30",
    gradient: "from-red-500 to-orange-500",
  },
  {
    id: "images",
    name: "Images",
    icon: "Image",
    color: "yellow",
    bgColor: "bg-yellow-500/20",
    textColor: "text-yellow-300",
    borderColor: "border-yellow-500/30",
    gradient: "from-yellow-500 to-amber-500",
  },
  {
    id: "documents",
    name: "Documents",
    icon: "FileText",
    color: "blue",
    bgColor: "bg-blue-500/20",
    textColor: "text-blue-300",
    borderColor: "border-blue-500/30",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    id: "3d-models",
    name: "3D Models",
    icon: "Box",
    color: "cyan",
    bgColor: "bg-cyan-500/20",
    textColor: "text-cyan-300",
    borderColor: "border-cyan-500/30",
    gradient: "from-cyan-500 to-teal-500",
  },
  {
    id: "code",
    name: "Code",
    icon: "Code",
    color: "green",
    bgColor: "bg-green-500/20",
    textColor: "text-green-300",
    borderColor: "border-green-500/30",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    id: "art",
    name: "Digital Art",
    icon: "Palette",
    color: "indigo",
    bgColor: "bg-indigo-500/20",
    textColor: "text-indigo-300",
    borderColor: "border-indigo-500/30",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    id: "templates",
    name: "Templates",
    icon: "Layout",
    color: "violet",
    bgColor: "bg-violet-500/20",
    textColor: "text-violet-300",
    borderColor: "border-violet-500/30",
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    id: "other",
    name: "Other",
    icon: "Folder",
    color: "gray",
    bgColor: "bg-gray-500/20",
    textColor: "text-gray-300",
    borderColor: "border-gray-500/30",
    gradient: "from-gray-500 to-slate-500",
  },
];

// Content Tags for filtering and organization
export const CONTENT_TAGS = [
  // Quality & Style
  "HD",
  "4K",
  "Premium",
  "Minimalist",
  "Abstract",
  "Realistic",
  "Vintage",
  "Modern",

  // License Related
  "Royalty Free",
  "Attribution Required",
  "Commercial Friendly",

  // Content Type Specific
  "Tutorial",
  "Template",
  "Stock",
  "Original",
  "Remix",
  "Sample",

  // Media Specific
  "Animated",
  "Static",
  "Looped",
  "Background",
  "Icon Set",
  "UI Kit",

  // Genre/Theme
  "Nature",
  "Technology",
  "Business",
  "Education",
  "Entertainment",
  "Gaming",
  "Fashion",
  "Food",
  "Travel",
  "Sports",

  // Technical
  "Editable",
  "Layered",
  "Vector",
  "Raster",
  "Open Source",

  // Other
  "Trending",
  "New",
  "Featured",
  "Popular",
  "Exclusive",
];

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

// Supported Networks - Sepolia only for production use
export const SUPPORTED_CHAINS = [11155111]; // Sepolia Testnet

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
