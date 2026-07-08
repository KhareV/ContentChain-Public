import { formatUnits } from "viem";

/**
 * Format wei to ETH with specified decimals
 * @param {BigInt|string} wei - Wei amount
 * @param {number} decimals - Number of decimals to display (default: 4)
 * @returns {string} Formatted ETH amount
 */
export const formatEther = (wei, decimals = 4) => {
  if (!wei) return "0";

  try {
    const eth = formatUnits(BigInt(wei), 18);
    return parseFloat(eth).toFixed(decimals);
  } catch (error) {
    console.error("Error formatting ether:", error);
    return "0";
  }
};

/**
 * Shorten Ethereum address
 * @param {string} address - Full Ethereum address
 * @param {number} chars - Number of characters to show on each side (default: 4)
 * @returns {string} Shortened address (e.g., 0x1234...5678)
 */
export const formatAddress = (address, chars = 4) => {
  if (!address) return "";

  if (address.length <= chars * 2 + 2) {
    return address;
  }

  return `${address.substring(0, chars + 2)}...${address.substring(
    address.length - chars
  )}`;
};

/**
 * Format Unix timestamp to readable date
 * @param {number} timestamp - Unix timestamp
 * @returns {string} Formatted date string
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return "";

  const date = new Date(Number(timestamp) * 1000);

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Convert license type ID to name
 * @param {number} licenseType - License type ID (0, 1, or 2)
 * @returns {string} License type name
 */
export const getLicenseTypeName = (licenseType) => {
  const types = {
    0: "PERSONAL",
    1: "COMMERCIAL",
    2: "EXCLUSIVE",
  };

  return types[licenseType] || "UNKNOWN";
};

/**
 * Get license type label for display
 * @param {number} licenseType - License type ID
 * @returns {string} Display label
 */
export const getLicenseTypeLabel = (licenseType) => {
  const labels = {
    0: "Personal Use",
    1: "Commercial Use",
    2: "Exclusive Rights",
  };

  return labels[licenseType] || "Unknown";
};

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} Formatted number with commas
 */
export const formatNumber = (num) => {
  if (!num) return "0";

  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

/**
 * Format file size to human readable
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text with ellipsis
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;

  return text.substring(0, maxLength) + "...";
};

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 * @returns {string} Percentage with 2 decimals
 */
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return "0";

  return ((value / total) * 100).toFixed(2);
};
