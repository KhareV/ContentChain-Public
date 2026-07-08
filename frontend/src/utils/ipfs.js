/**
 * IPFS Gateway Utilities
 * Provides fallback gateways for IPFS content retrieval
 */

// List of public IPFS gateways (in order of preference)
const IPFS_GATEWAYS = [
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/",
  "https://gateway.pinata.cloud/ipfs/",
  "https://dweb.link/ipfs/",
];

/**
 * Convert IPFS hash to gateway URL
 * @param {string} hash - IPFS hash (with or without ipfs:// prefix)
 * @param {number} gatewayIndex - Index of gateway to use (for fallback)
 * @returns {string} - Full gateway URL
 */
export const getIpfsUrl = (hash, gatewayIndex = 0) => {
  if (!hash) return "";

  // Remove ipfs:// prefix if present
  const cleanHash = hash.replace("ipfs://", "").trim();

  // If it's already a full URL, return as-is
  if (cleanHash.startsWith("http://") || cleanHash.startsWith("https://")) {
    return cleanHash;
  }

  // Use the specified gateway (with fallback to first gateway)
  const gateway = IPFS_GATEWAYS[gatewayIndex] || IPFS_GATEWAYS[0];
  return `${gateway}${cleanHash}`;
};

/**
 * Get all possible gateway URLs for an IPFS hash
 * @param {string} hash - IPFS hash
 * @returns {string[]} - Array of gateway URLs
 */
export const getAllIpfsUrls = (hash) => {
  if (!hash) return [];
  const cleanHash = hash.replace("ipfs://", "").trim();
  return IPFS_GATEWAYS.map((gateway) => `${gateway}${cleanHash}`);
};

export default {
  getIpfsUrl,
  getAllIpfsUrls,
};
