// Script to register content from ContentMarketplace into LicenseManager
// This enables time-limited licensing for existing content

const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Registering content with LicenseManager...\n");

  // Get deployed contract addresses (Sepolia)
  const CONTENT_MARKETPLACE_ADDRESS =
    "0xc5F2bfeA45bC10153B7A1D8d69Ff31C9fE35306a";
  const LICENSE_MANAGER_ADDRESS = "0x1C4FE9096Dc0aE04d22f5a7d041A64182FD463D6";

  // Get contract instances
  const ContentMarketplace = await ethers.getContractAt(
    "ContentMarketplace",
    CONTENT_MARKETPLACE_ADDRESS
  );

  const LicenseManager = await ethers.getContractAt(
    "LicenseManager",
    LICENSE_MANAGER_ADDRESS
  );

  const [deployer] = await ethers.getSigners();
  console.log("📝 Registering with account:", deployer.address);

  // Get content count from ContentMarketplace
  const contentCount = await ContentMarketplace.contentCount();
  console.log(`📊 Total content in marketplace: ${contentCount}\n`);

  // Register each content piece with LicenseManager
  for (let i = 1; i <= contentCount; i++) {
    try {
      const content = await ContentMarketplace.getContent(i);

      // Check if already registered
      const pricing = await LicenseManager.getContentPricing(i);
      if (pricing.perpetualPrice > 0) {
        console.log(`⏭️  Content ${i} already registered, skipping...`);
        continue;
      }

      console.log(`\n📄 Registering Content ${i}:`);
      console.log(`   Title: ${content.title}`);
      console.log(`   Creator: ${content.creator}`);
      console.log(`   Price: ${ethers.formatEther(content.price)} ETH`);

      // Calculate pricing tiers based on base price
      // Perpetual = base price
      // 1 Year = 90% of perpetual
      // 6 Months = 75% of perpetual
      // 3 Months = 50% of perpetual
      // 1 Month = 20% of perpetual
      const perpetualPrice = content.price;
      const oneYearPrice = (content.price * 90n) / 100n;
      const sixMonthPrice = (content.price * 75n) / 100n;
      const threeMonthPrice = (content.price * 50n) / 100n;
      const oneMonthPrice = (content.price * 20n) / 100n;

      console.log("\n   📊 Pricing Tiers:");
      console.log(`   Perpetual: ${ethers.formatEther(perpetualPrice)} ETH`);
      console.log(`   1 Year: ${ethers.formatEther(oneYearPrice)} ETH`);
      console.log(`   6 Months: ${ethers.formatEther(sixMonthPrice)} ETH`);
      console.log(`   3 Months: ${ethers.formatEther(threeMonthPrice)} ETH`);
      console.log(`   1 Month: ${ethers.formatEther(oneMonthPrice)} ETH`);

      // Register content
      const tx = await LicenseManager.registerContent(
        i,
        content.creator,
        perpetualPrice,
        oneMonthPrice,
        threeMonthPrice,
        sixMonthPrice,
        oneYearPrice
      );

      await tx.wait();
      console.log(`   ✅ Content ${i} registered successfully!`);
    } catch (error) {
      console.error(`   ❌ Error registering content ${i}:`, error.message);
    }
  }

  console.log("\n✨ Registration complete!\n");

  // Verify registrations
  console.log("🔍 Verification:");
  for (let i = 1; i <= contentCount; i++) {
    const pricing = await LicenseManager.getContentPricing(i);
    if (pricing.perpetualPrice > 0) {
      console.log(
        `✅ Content ${i}: Registered (Perpetual: ${ethers.formatEther(
          pricing.perpetualPrice
        )} ETH)`
      );
    } else {
      console.log(`❌ Content ${i}: Not registered`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
