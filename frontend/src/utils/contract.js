// Import contract deployment info
import deploymentInfoData from "../contracts/deploymentInfo.js";
import contractArtifactData from "../contracts/ContentMarketplace.js";

// Export contract address and ABI
export const CONTRACT_ADDRESS = deploymentInfoData.address;
export const CONTRACT_ABI = contractArtifactData.abi;
