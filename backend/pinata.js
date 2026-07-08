const pinataSDK = require("@pinata/sdk");
require("dotenv").config();

// Initialize Pinata SDK
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_KEY,
});

/**
 * Test Pinata authentication
 */
async function testAuthentication() {
  try {
    const result = await pinata.testAuthentication();
    console.log("✅ Pinata authentication successful:", result.authenticated);
    return result.authenticated;
  } catch (error) {
    console.error("❌ Pinata authentication failed:", error.message);
    throw new Error("Pinata authentication failed. Check your API keys.");
  }
}

/**
 * Upload a file to IPFS via Pinata
 * @param {string} filePath - Path to the file to upload
 * @param {object} metadata - Metadata for the file
 * @returns {Promise<string>} IPFS hash of the uploaded file
 */
async function uploadFile(filePath, metadata = {}) {
  try {
    // Test authentication before upload
    await testAuthentication();

    const fs = require("fs");
    const readableStreamForFile = fs.createReadStream(filePath);

    const options = {
      pinataMetadata: {
        name: metadata.name || "ContentChain Upload",
        keyvalues: metadata.keyvalues || {},
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    console.log("📤 Uploading file to Pinata...");
    const result = await pinata.pinFileToIPFS(readableStreamForFile, options);

    console.log("✅ File pinned successfully");
    console.log(`   IPFS Hash: ${result.IpfsHash}`);
    console.log(`   Pin Size: ${result.PinSize} bytes`);
    console.log(`   Timestamp: ${result.Timestamp}`);

    return result.IpfsHash;
  } catch (error) {
    console.error("❌ Error uploading file to Pinata:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
}

/**
 * Upload JSON metadata to IPFS via Pinata
 * @param {object} metadata - Metadata object to upload
 * @returns {Promise<string>} IPFS hash of the uploaded metadata
 */
async function uploadMetadata(metadata) {
  try {
    // Test authentication before upload
    await testAuthentication();

    const options = {
      pinataMetadata: {
        name: `${metadata.title || "ContentChain"} - Metadata`,
        keyvalues: {
          type: "metadata",
          creator: metadata.creator || "unknown",
          uploadedAt: new Date().toISOString(),
        },
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    console.log("📤 Uploading metadata to Pinata...");
    const result = await pinata.pinJSONToIPFS(metadata, options);

    console.log("✅ Metadata pinned successfully");
    console.log(`   IPFS Hash: ${result.IpfsHash}`);
    console.log(`   Pin Size: ${result.PinSize} bytes`);
    console.log(`   Timestamp: ${result.Timestamp}`);

    return result.IpfsHash;
  } catch (error) {
    console.error("❌ Error uploading metadata to Pinata:", error);
    throw new Error(`Failed to upload metadata: ${error.message}`);
  }
}

/**
 * Get the gateway URL for an IPFS hash
 * @param {string} hash - IPFS hash
 * @returns {string} Full gateway URL
 */
function getGatewayUrl(hash) {
  if (!hash) {
    throw new Error("IPFS hash is required");
  }
  return `https://gateway.pinata.cloud/ipfs/${hash}`;
}

/**
 * Unpin a file from Pinata (optional cleanup)
 * @param {string} hash - IPFS hash to unpin
 * @returns {Promise<boolean>} Success status
 */
async function unpinFile(hash) {
  try {
    await pinata.unpin(hash);
    console.log(`✅ Unpinned ${hash} from Pinata`);
    return true;
  } catch (error) {
    console.error("❌ Error unpinning file:", error);
    throw new Error(`Failed to unpin file: ${error.message}`);
  }
}

/**
 * Get pinned files list from Pinata
 * @param {object} filters - Optional filters
 * @returns {Promise<Array>} List of pinned files
 */
async function getPinnedFiles(filters = {}) {
  try {
    const result = await pinata.pinList(filters);
    return result.rows;
  } catch (error) {
    console.error("❌ Error getting pinned files:", error);
    throw new Error(`Failed to get pinned files: ${error.message}`);
  }
}

module.exports = {
  uploadFile,
  uploadMetadata,
  getGatewayUrl,
  unpinFile,
  getPinnedFiles,
  testAuthentication,
};
