// Import contract deployment info as raw JSON
import deploymentInfoRaw from "../contracts/deploymentInfo.json?raw";
import contractArtifactRaw from "../contracts/ContentMarketplace.json?raw";

// Parse JSON
const deploymentInfo = JSON.parse(deploymentInfoRaw);
const contractArtifact = JSON.parse(contractArtifactRaw);

// Export contract address and ABI
export const CONTRACT_ADDRESS = deploymentInfo.address;
export const CONTRACT_ABI = contractArtifact.abi;
