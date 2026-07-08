const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * Deploy all new ContentChain smart contracts
 * Deploys: ContentNFT, LicenseManager, ContentVerification, UserProfile, ReviewSystem
 */
async function main() {
  console.log("🚀 Starting ContentChain Enhanced Contracts Deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  const deployedContracts = {};

  try {
    // ========================================
    // 1. Deploy ContentNFT (ERC-721)
    // ========================================
    console.log("📦 Deploying ContentNFT...");
    const ContentNFT = await hre.ethers.getContractFactory("ContentNFT");
    const contentNFT = await ContentNFT.deploy();
    await contentNFT.waitForDeployment();
    const contentNFTAddress = await contentNFT.getAddress();
    console.log("✅ ContentNFT deployed to:", contentNFTAddress);
    deployedContracts.ContentNFT = {
      address: contentNFTAddress,
      name: "ContentNFT",
      description: "ERC-721 NFT contract for content ownership with royalties",
    };

    // ========================================
    // 2. Deploy LicenseManager
    // ========================================
    console.log("\n📦 Deploying LicenseManager...");
    const LicenseManager = await hre.ethers.getContractFactory(
      "LicenseManager"
    );
    const licenseManager = await LicenseManager.deploy();
    await licenseManager.waitForDeployment();
    const licenseManagerAddress = await licenseManager.getAddress();
    console.log("✅ LicenseManager deployed to:", licenseManagerAddress);
    deployedContracts.LicenseManager = {
      address: licenseManagerAddress,
      name: "LicenseManager",
      description: "Manages time-limited licenses with expiration and renewal",
    };

    // ========================================
    // 3. Deploy ContentVerification
    // ========================================
    console.log("\n📦 Deploying ContentVerification...");
    const ContentVerification = await hre.ethers.getContractFactory(
      "ContentVerification"
    );
    const contentVerification = await ContentVerification.deploy();
    await contentVerification.waitForDeployment();
    const contentVerificationAddress = await contentVerification.getAddress();
    console.log(
      "✅ ContentVerification deployed to:",
      contentVerificationAddress
    );
    deployedContracts.ContentVerification = {
      address: contentVerificationAddress,
      name: "ContentVerification",
      description: "Handles content verification and duplicate detection",
    };

    // ========================================
    // 4. Deploy UserProfile
    // ========================================
    console.log("\n📦 Deploying UserProfile...");
    const UserProfile = await hre.ethers.getContractFactory("UserProfile");
    const userProfile = await UserProfile.deploy();
    await userProfile.waitForDeployment();
    const userProfileAddress = await userProfile.getAddress();
    console.log("✅ UserProfile deployed to:", userProfileAddress);
    deployedContracts.UserProfile = {
      address: userProfileAddress,
      name: "UserProfile",
      description: "Manages user profiles, portfolios, and reputation",
    };

    // ========================================
    // 5. Deploy ReviewSystem
    // ========================================
    console.log("\n📦 Deploying ReviewSystem...");
    const ReviewSystem = await hre.ethers.getContractFactory("ReviewSystem");
    const reviewSystem = await ReviewSystem.deploy();
    await reviewSystem.waitForDeployment();
    const reviewSystemAddress = await reviewSystem.getAddress();
    console.log("✅ ReviewSystem deployed to:", reviewSystemAddress);
    deployedContracts.ReviewSystem = {
      address: reviewSystemAddress,
      name: "ReviewSystem",
      description: "Manages ratings, reviews, and feedback system",
    };

    // ========================================
    // Save Deployment Information
    // ========================================
    console.log("\n💾 Saving deployment information...");

    const deploymentInfo = {
      network: hre.network.name,
      chainId: hre.network.config.chainId,
      deployer: deployer.address,
      deploymentDate: new Date().toISOString(),
      contracts: deployedContracts,
    };

    // Save to contracts directory
    const contractsDir = path.join(__dirname, "../contracts");
    fs.writeFileSync(
      path.join(contractsDir, "enhanced-deployment.json"),
      JSON.stringify(deploymentInfo, null, 2)
    );

    // Save to frontend src/contracts directory
    const frontendContractsDir = path.join(
      __dirname,
      "../../frontend/src/contracts"
    );
    if (!fs.existsSync(frontendContractsDir)) {
      fs.mkdirSync(frontendContractsDir, { recursive: true });
    }

    fs.writeFileSync(
      path.join(frontendContractsDir, "enhanced-deployment.json"),
      JSON.stringify(deploymentInfo, null, 2)
    );

    // ========================================
    // Save ABIs
    // ========================================
    console.log("💾 Saving contract ABIs...");

    const contracts = [
      "ContentNFT",
      "LicenseManager",
      "ContentVerification",
      "UserProfile",
      "ReviewSystem",
    ];

    for (const contractName of contracts) {
      const artifactPath = path.join(
        __dirname,
        `../artifacts/contracts/${contractName}.sol/${contractName}.json`
      );

      if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

        // Save to frontend
        const abiData = {
          contractName: contractName,
          abi: artifact.abi,
          bytecode: artifact.bytecode,
        };

        fs.writeFileSync(
          path.join(frontendContractsDir, `${contractName}.json`),
          JSON.stringify(abiData, null, 2)
        );

        // Also save as .js for ES module import
        const jsContent = `export const ${contractName}ABI = ${JSON.stringify(
          artifact.abi,
          null,
          2
        )};\n\nexport default { abi: ${contractName}ABI };`;
        fs.writeFileSync(
          path.join(frontendContractsDir, `${contractName}.js`),
          jsContent
        );
      }
    }

    // ========================================
    // Create Integration Helper
    // ========================================
    console.log("📝 Creating integration helper...");

    const helperContent = `// Enhanced Contracts Integration
// Auto-generated on ${new Date().toISOString()}

export const ENHANCED_CONTRACTS = ${JSON.stringify(deployedContracts, null, 2)};

export const CONTRACT_ADDRESSES = {
  ContentNFT: "${deployedContracts.ContentNFT.address}",
  LicenseManager: "${deployedContracts.LicenseManager.address}",
  ContentVerification: "${deployedContracts.ContentVerification.address}",
  UserProfile: "${deployedContracts.UserProfile.address}",
  ReviewSystem: "${deployedContracts.ReviewSystem.address}"
};

export default {
  contracts: ENHANCED_CONTRACTS,
  addresses: CONTRACT_ADDRESSES,
  network: "${hre.network.name}",
  chainId: ${hre.network.config.chainId}
};
`;

    fs.writeFileSync(
      path.join(frontendContractsDir, "enhanced-contracts.js"),
      helperContent
    );

    // ========================================
    // Display Summary
    // ========================================
    console.log("\n" + "=".repeat(60));
    console.log("🎉 DEPLOYMENT COMPLETED SUCCESSFULLY!");
    console.log("=".repeat(60));
    console.log("\n📋 Deployment Summary:\n");

    Object.entries(deployedContracts).forEach(([name, info]) => {
      console.log(`${name}:`);
      console.log(`  Address: ${info.address}`);
      console.log(`  Description: ${info.description}\n`);
    });

    console.log("Network:", hre.network.name);
    console.log("Chain ID:", hre.network.config.chainId);
    console.log("Deployer:", deployer.address);
    console.log("\n" + "=".repeat(60));

    // ========================================
    // Verification Instructions
    // ========================================
    if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
      console.log("\n📝 To verify contracts on Etherscan, run:");
      console.log("=".repeat(60));
      Object.entries(deployedContracts).forEach(([name, info]) => {
        console.log(
          `npx hardhat verify --network ${hre.network.name} ${info.address}`
        );
      });
      console.log("=".repeat(60));
    }

    // ========================================
    // Next Steps
    // ========================================
    console.log("\n✨ NEXT STEPS:");
    console.log("=".repeat(60));
    console.log("1. ✅ Contracts deployed successfully");
    console.log(
      "2. 📝 Review deployment info in: contracts/enhanced-deployment.json"
    );
    console.log("3. 🔗 ABIs saved to: frontend/src/contracts/");
    console.log("4. 🎨 Update frontend to use new contract addresses");
    console.log("5. 🧪 Test contract interactions");
    console.log("6. 🔍 Verify contracts on Etherscan (if on testnet/mainnet)");
    console.log("7. 🚀 Integrate features into your application");
    console.log("=".repeat(60));

    return deployedContracts;
  } catch (error) {
    console.error("\n❌ Deployment failed:", error);
    throw error;
  }
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
