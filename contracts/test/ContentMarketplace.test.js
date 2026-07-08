const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ContentMarketplace", function () {
  let marketplace;
  let owner;
  let creator;
  let buyer1;
  let buyer2;

  const CONTENT_PRICE = ethers.parseEther("0.1");
  const PLATFORM_FEE = 10; // 10%

  beforeEach(async function () {
    // Get signers
    [owner, creator, buyer1, buyer2] = await ethers.getSigners();

    // Deploy contract
    const ContentMarketplace = await ethers.getContractFactory(
      "ContentMarketplace"
    );
    marketplace = await ContentMarketplace.deploy();
    await marketplace.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await marketplace.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero content count", async function () {
      expect(await marketplace.contentCount()).to.equal(0);
    });

    it("Should initialize with zero purchase count", async function () {
      expect(await marketplace.purchaseCount()).to.equal(0);
    });

    it("Should set platform fee to 10%", async function () {
      expect(await marketplace.platformFee()).to.equal(PLATFORM_FEE);
    });
  });

  describe("Content Upload", function () {
    it("Should upload content successfully", async function () {
      await expect(
        marketplace.connect(creator).uploadContent(
          "QmTestHash123",
          "QmMetadataHash456",
          "Test Content",
          CONTENT_PRICE,
          0 // PERSONAL license
        )
      )
        .to.emit(marketplace, "ContentUploaded")
        .withArgs(
          1,
          creator.address,
          "QmTestHash123",
          "Test Content",
          CONTENT_PRICE,
          0
        );

      expect(await marketplace.contentCount()).to.equal(1);
    });

    it("Should store content details correctly", async function () {
      await marketplace.connect(creator).uploadContent(
        "QmTestHash123",
        "QmMetadataHash456",
        "Test Content",
        CONTENT_PRICE,
        1 // COMMERCIAL license
      );

      const content = await marketplace.getContent(1);
      expect(content.id).to.equal(1);
      expect(content.creator).to.equal(creator.address);
      expect(content.ipfsHash).to.equal("QmTestHash123");
      expect(content.metadataHash).to.equal("QmMetadataHash456");
      expect(content.title).to.equal("Test Content");
      expect(content.price).to.equal(CONTENT_PRICE);
      expect(content.licenseType).to.equal(1);
      expect(content.totalSales).to.equal(0);
      expect(content.isActive).to.equal(true);
    });

    it("Should reject upload with empty IPFS hash", async function () {
      await expect(
        marketplace
          .connect(creator)
          .uploadContent(
            "",
            "QmMetadataHash456",
            "Test Content",
            CONTENT_PRICE,
            0
          )
      ).to.be.revertedWith("IPFS hash is required");
    });

    it("Should reject upload with empty metadata hash", async function () {
      await expect(
        marketplace
          .connect(creator)
          .uploadContent("QmTestHash123", "", "Test Content", CONTENT_PRICE, 0)
      ).to.be.revertedWith("Metadata hash is required");
    });

    it("Should reject upload with empty title", async function () {
      await expect(
        marketplace
          .connect(creator)
          .uploadContent(
            "QmTestHash123",
            "QmMetadataHash456",
            "",
            CONTENT_PRICE,
            0
          )
      ).to.be.revertedWith("Title is required");
    });

    it("Should reject upload with zero price", async function () {
      await expect(
        marketplace
          .connect(creator)
          .uploadContent(
            "QmTestHash123",
            "QmMetadataHash456",
            "Test Content",
            0,
            0
          )
      ).to.be.revertedWith("Price must be greater than 0");
    });
  });

  describe("License Purchase", function () {
    beforeEach(async function () {
      // Upload content before each test
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmTestHash123",
          "QmMetadataHash456",
          "Test Content",
          CONTENT_PRICE,
          0
        );
    });

    it("Should purchase license successfully", async function () {
      await expect(
        marketplace.connect(buyer1).purchaseLicense(1, { value: CONTENT_PRICE })
      )
        .to.emit(marketplace, "LicensePurchased")
        .withArgs(
          1,
          buyer1.address,
          creator.address,
          CONTENT_PRICE,
          await ethers.provider.getBlock("latest").then((b) => b.timestamp + 1)
        );

      expect(await marketplace.hasLicense(1, buyer1.address)).to.equal(true);
      expect(await marketplace.purchaseCount()).to.equal(1);
    });

    it("Should calculate platform fee and creator earnings correctly", async function () {
      const platformAmount =
        (CONTENT_PRICE * BigInt(PLATFORM_FEE)) / BigInt(100);
      const creatorAmount = CONTENT_PRICE - platformAmount;

      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });

      expect(await marketplace.creatorEarnings(creator.address)).to.equal(
        creatorAmount
      );
    });

    it("Should increment total sales", async function () {
      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });

      const content = await marketplace.getContent(1);
      expect(content.totalSales).to.equal(1);
    });

    it("Should allow multiple buyers for the same content", async function () {
      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });
      await marketplace
        .connect(buyer2)
        .purchaseLicense(1, { value: CONTENT_PRICE });

      expect(await marketplace.hasLicense(1, buyer1.address)).to.equal(true);
      expect(await marketplace.hasLicense(1, buyer2.address)).to.equal(true);

      const content = await marketplace.getContent(1);
      expect(content.totalSales).to.equal(2);
    });

    it("Should reject purchase with incorrect payment", async function () {
      const incorrectAmount = ethers.parseEther("0.05");

      await expect(
        marketplace
          .connect(buyer1)
          .purchaseLicense(1, { value: incorrectAmount })
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should reject duplicate purchase by same buyer", async function () {
      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });

      await expect(
        marketplace.connect(buyer1).purchaseLicense(1, { value: CONTENT_PRICE })
      ).to.be.revertedWith("Already owns this license");
    });

    it("Should reject purchase of inactive content", async function () {
      await marketplace.connect(creator).toggleContentStatus(1);

      await expect(
        marketplace.connect(buyer1).purchaseLicense(1, { value: CONTENT_PRICE })
      ).to.be.revertedWith("Content is not active");
    });

    it("Should reject creator purchasing own content", async function () {
      await expect(
        marketplace
          .connect(creator)
          .purchaseLicense(1, { value: CONTENT_PRICE })
      ).to.be.revertedWith("Creator cannot purchase own content");
    });

    it("Should reject purchase with invalid content ID", async function () {
      await expect(
        marketplace
          .connect(buyer1)
          .purchaseLicense(999, { value: CONTENT_PRICE })
      ).to.be.revertedWith("Invalid content ID");
    });
  });

  describe("Withdraw Earnings", function () {
    beforeEach(async function () {
      // Upload content and make purchase
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmTestHash123",
          "QmMetadataHash456",
          "Test Content",
          CONTENT_PRICE,
          0
        );
      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });
    });

    it("Should allow creator to withdraw earnings", async function () {
      const earnings = await marketplace.creatorEarnings(creator.address);
      const initialBalance = await ethers.provider.getBalance(creator.address);

      const tx = await marketplace.connect(creator).withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(creator.address);

      expect(finalBalance).to.equal(initialBalance + earnings - gasUsed);
      expect(await marketplace.creatorEarnings(creator.address)).to.equal(0);
    });

    it("Should emit Withdrawal event", async function () {
      const earnings = await marketplace.creatorEarnings(creator.address);

      await expect(marketplace.connect(creator).withdraw())
        .to.emit(marketplace, "Withdrawal")
        .withArgs(creator.address, earnings);
    });

    it("Should reject withdrawal with no earnings", async function () {
      await expect(marketplace.connect(buyer2).withdraw()).to.be.revertedWith(
        "No earnings to withdraw"
      );
    });

    it("Should handle multiple withdrawals correctly", async function () {
      // First withdrawal
      await marketplace.connect(creator).withdraw();
      expect(await marketplace.creatorEarnings(creator.address)).to.equal(0);

      // Another purchase
      await marketplace
        .connect(buyer2)
        .purchaseLicense(1, { value: CONTENT_PRICE });

      // Second withdrawal
      const newEarnings = await marketplace.creatorEarnings(creator.address);
      expect(newEarnings).to.be.gt(0);

      await marketplace.connect(creator).withdraw();
      expect(await marketplace.creatorEarnings(creator.address)).to.equal(0);
    });
  });

  describe("Get Creator Content", function () {
    it("Should return all content by creator", async function () {
      await marketplace
        .connect(creator)
        .uploadContent("QmHash1", "QmMeta1", "Content 1", CONTENT_PRICE, 0);
      await marketplace
        .connect(creator)
        .uploadContent("QmHash2", "QmMeta2", "Content 2", CONTENT_PRICE, 1);

      const creatorContent = await marketplace.getCreatorContent(
        creator.address
      );
      expect(creatorContent.length).to.equal(2);
      expect(creatorContent[0].title).to.equal("Content 1");
      expect(creatorContent[1].title).to.equal("Content 2");
    });

    it("Should return empty array for creator with no content", async function () {
      const creatorContent = await marketplace.getCreatorContent(
        buyer1.address
      );
      expect(creatorContent.length).to.equal(0);
    });

    it("Should filter content by creator correctly", async function () {
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmHash1",
          "QmMeta1",
          "Creator Content",
          CONTENT_PRICE,
          0
        );
      await marketplace
        .connect(buyer1)
        .uploadContent("QmHash2", "QmMeta2", "Buyer Content", CONTENT_PRICE, 0);

      const creatorContent = await marketplace.getCreatorContent(
        creator.address
      );
      expect(creatorContent.length).to.equal(1);
      expect(creatorContent[0].creator).to.equal(creator.address);
    });
  });

  describe("Toggle Content Status", function () {
    beforeEach(async function () {
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmTestHash123",
          "QmMetadataHash456",
          "Test Content",
          CONTENT_PRICE,
          0
        );
    });

    it("Should toggle content status", async function () {
      let content = await marketplace.getContent(1);
      expect(content.isActive).to.equal(true);

      await marketplace.connect(creator).toggleContentStatus(1);

      content = await marketplace.getContent(1);
      expect(content.isActive).to.equal(false);
    });

    it("Should emit ContentStatusToggled event", async function () {
      await expect(marketplace.connect(creator).toggleContentStatus(1))
        .to.emit(marketplace, "ContentStatusToggled")
        .withArgs(1, false);
    });

    it("Should only allow creator to toggle status", async function () {
      await expect(
        marketplace.connect(buyer1).toggleContentStatus(1)
      ).to.be.revertedWith("Only creator can toggle status");
    });

    it("Should reject toggle for invalid content ID", async function () {
      await expect(
        marketplace.connect(creator).toggleContentStatus(999)
      ).to.be.revertedWith("Invalid content ID");
    });
  });

  describe("Get All Active Content", function () {
    it("Should return only active content", async function () {
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmHash1",
          "QmMeta1",
          "Active Content",
          CONTENT_PRICE,
          0
        );
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmHash2",
          "QmMeta2",
          "Inactive Content",
          CONTENT_PRICE,
          0
        );

      await marketplace.connect(creator).toggleContentStatus(2);

      const activeContent = await marketplace.getAllActiveContent();
      expect(activeContent.length).to.equal(1);
      expect(activeContent[0].title).to.equal("Active Content");
    });
  });

  describe("Platform Fee Management", function () {
    it("Should allow owner to update platform fee", async function () {
      await expect(marketplace.connect(owner).updatePlatformFee(15))
        .to.emit(marketplace, "PlatformFeeUpdated")
        .withArgs(10, 15);

      expect(await marketplace.platformFee()).to.equal(15);
    });

    it("Should reject fee update above 20%", async function () {
      await expect(
        marketplace.connect(owner).updatePlatformFee(25)
      ).to.be.revertedWith("Fee cannot exceed 20%");
    });

    it("Should only allow owner to update fee", async function () {
      await expect(
        marketplace.connect(buyer1).updatePlatformFee(15)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });
  });

  describe("Platform Fee Withdrawal", function () {
    beforeEach(async function () {
      await marketplace
        .connect(creator)
        .uploadContent(
          "QmTestHash123",
          "QmMetadataHash456",
          "Test Content",
          CONTENT_PRICE,
          0
        );
      await marketplace
        .connect(buyer1)
        .purchaseLicense(1, { value: CONTENT_PRICE });
    });

    it("Should allow owner to withdraw platform fees", async function () {
      const initialBalance = await ethers.provider.getBalance(owner.address);

      const tx = await marketplace.connect(owner).withdrawPlatformFees();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(owner.address);
      const platformFees = (CONTENT_PRICE * BigInt(PLATFORM_FEE)) / BigInt(100);

      expect(finalBalance).to.be.gt(initialBalance - gasUsed);
    });

    it("Should only allow owner to withdraw platform fees", async function () {
      await expect(
        marketplace.connect(buyer1).withdrawPlatformFees()
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });
  });
});
