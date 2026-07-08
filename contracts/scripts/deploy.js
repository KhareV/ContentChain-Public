const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting ContentMarketplace deployment...\n");

  // Get network info
  const network = hre.network.name;
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);

  console.log("📊 Deployment Information:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Network:        ${network}`);
  console.log(
    `Chain ID:       ${(await hre.ethers.provider.getNetwork()).chainId}`
  );
  console.log(`Deployer:       ${deployer.address}`);
  console.log(`Balance:        ${hre.ethers.formatEther(balance)} ETH`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Deploy contract
  console.log("📝 Deploying ContentMarketplace contract...");
  const ContentMarketplace = await hre.ethers.getContractFactory(
    "ContentMarketplace"
  );
  const marketplace = await ContentMarketplace.deploy();

  await marketplace.waitForDeployment();
  const contractAddress = await marketplace.getAddress();

  console.log("✅ Contract deployed successfully!\n");

  // Wait for confirmations
  const confirmations = network === "sepolia" ? 5 : 1;
  console.log(`⏳ Waiting for ${confirmations} confirmation(s)...`);

  await marketplace.deploymentTransaction().wait(confirmations);

  console.log("✅ Confirmations received!\n");

  // Contract details
  console.log("📋 Contract Details:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`Address:        ${contractAddress}`);
  console.log(`Tx Hash:        ${marketplace.deploymentTransaction().hash}`);
  console.log(
    `Block Number:   ${marketplace.deploymentTransaction().blockNumber}`
  );
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Save deployment info to frontend
  const contractsDir = path.join(__dirname, "../../frontend/src/contracts");

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
    console.log("📁 Created contracts directory in frontend");
  }

  // Get the contract artifact for ABI
  const artifact = await hre.artifacts.readArtifact("ContentMarketplace");

  // Save deployment info
  const deploymentInfo = {
    address: contractAddress,
    network: network,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
    txHash: marketplace.deploymentTransaction().hash,
  };

  fs.writeFileSync(
    path.join(contractsDir, "deploymentInfo.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Save full ABI
  fs.writeFileSync(
    path.join(contractsDir, "ContentMarketplace.json"),
    JSON.stringify(artifact, null, 2)
  );

  console.log("💾 Saved deployment info to frontend/src/contracts/");
  console.log("   - deploymentInfo.json");
  console.log("   - ContentMarketplace.json\n");

  // Network-specific instructions
  if (network === "sepolia") {
    console.log("🔍 Verify your contract on Etherscan:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`npx hardhat verify --network sepolia ${contractAddress}`);
    console.log("\n📱 View on Etherscan:");
    console.log(`https://sepolia.etherscan.io/address/${contractAddress}\n`);
  } else if (network === "localhost" || network === "hardhat") {
    console.log("🏠 Local Development Setup:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("1. Keep the Hardhat node running");
    console.log("2. Import account to MetaMask:");
    console.log("   - Network: Localhost 8545");
    console.log("   - Chain ID: 31337");
    console.log("   - Use private key from hardhat node output");
    console.log("3. Start the backend: cd backend && npm run dev");
    console.log("4. Start the frontend: cd frontend && npm run dev");
    console.log("5. Open http://localhost:5173\n");
  }

  console.log("✨ Deployment completed successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Return deployment info for potential scripting
  return {
    address: contractAddress,
    network: network,
    artifact: artifact,
  };
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
