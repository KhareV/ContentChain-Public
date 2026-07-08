import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { ethers } from "ethers";
import { motion } from "framer-motion";

// Hooks
import { useMintContentNFT, useCheckDuplicate } from "../hooks/useContentNFT";
import { useRegisterContent } from "../hooks/useLicenseManager";
import { useRegisterContentVerification } from "../hooks/useContentVerification";
import { useProfileExists } from "../hooks/useUserProfile";
import { useNotificationStore } from "../hooks/useNotificationStore";
import { usePinata } from "../hooks/usePinata";
import {
  CONTENT_CATEGORIES,
  getRecommendedPricing,
} from "../utils/enhancedContracts";

const MintNFT = () => {
  const navigate = useNavigate();
  const { address } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const [step, setStep] = useState(1); // 1: Upload, 2: Pricing, 3: Confirm
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Art",
    contentFile: null,
    royaltyPercentage: 250, // 2.5%
    pricing: {
      perpetual: "1.0",
      oneMonth: "0.15",
      threeMonth: "0.35",
      sixMonth: "0.60",
      oneYear: "0.90",
    },
  });

  const [contentPreview, setContentPreview] = useState(null);
  const [contentHash, setContentHash] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const { exists: profileExists } = useProfileExists(address);
  const {
    mintContent,
    isLoading: minting,
    isSuccess: mintSuccess,
  } = useMintContentNFT();
  const { registerContent: registerLicense } = useRegisterContent();
  const { registerContent: registerVerification } =
    useRegisterContentVerification();
  const { upload: uploadToPinata } = usePinata();
  const { isDuplicate, isLoading: checkingDuplicate } =
    useCheckDuplicate(contentHash);

  // Check if user has profile
  React.useEffect(() => {
    if (address && !profileExists) {
      addNotification("Please create a profile first", "error");
      navigate("/create-profile");
    }
  }, [profileExists, address, navigate, addNotification]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePricingChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      pricing: { ...prev.pricing, [name]: value },
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, contentFile: file }));

      // Create preview for images/videos
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        setContentPreview(URL.createObjectURL(file));
      } else {
        setContentPreview(null);
      }
    }
  };

  const applyRecommendedPricing = () => {
    const recommended = getRecommendedPricing(
      ethers.utils.parseEther(formData.pricing.perpetual)
    );

    setFormData((prev) => ({
      ...prev,
      pricing: {
        perpetual: formData.pricing.perpetual,
        oneMonth: ethers.utils.formatEther(recommended.oneMonth),
        threeMonth: ethers.utils.formatEther(recommended.threeMonth),
        sixMonth: ethers.utils.formatEther(recommended.sixMonth),
        oneYear: ethers.utils.formatEther(recommended.oneYear),
      },
    }));

    addNotification("Applied recommended pricing", "success");
  };

  const handleMint = async () => {
    if (!address || !formData.contentFile) {
      addNotification("Please fill all required fields", "error");
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Upload content to IPFS
      addNotification("Uploading to IPFS...", "info");
      const contentResult = await uploadToPinata(formData.contentFile);
      const contentIpfsHash = contentResult.IpfsHash;
      setContentHash(contentIpfsHash);

      // Check for duplicates
      if (isDuplicate) {
        addNotification("This content has already been uploaded!", "error");
        setIsUploading(false);
        return;
      }

      // Step 2: Upload metadata
      const metadata = {
        name: formData.title,
        description: formData.description,
        image: `ipfs://${contentIpfsHash}`,
        category: formData.category,
        creator: address,
        attributes: [
          { trait_type: "Category", value: formData.category },
          { trait_type: "Creator", value: address },
        ],
      };

      const metadataResult = await uploadToPinata(
        new Blob([JSON.stringify(metadata)], { type: "application/json" })
      );
      const metadataUri = `ipfs://${metadataResult.IpfsHash}`;

      // Step 3: Mint NFT
      addNotification("Minting NFT...", "info");
      const mintTx = await mintContent({
        args: [
          contentIpfsHash,
          metadataUri,
          ethers.utils.parseEther(formData.pricing.perpetual),
          formData.category,
          formData.royaltyPercentage,
        ],
      });

      const receipt = await mintTx.wait();
      const tokenId = receipt.events?.find((e) => e.event === "ContentMinted")
        ?.args?.tokenId;

      if (!tokenId) {
        throw new Error("Failed to get token ID");
      }

      // Step 4: Register for license pricing
      addNotification("Registering license pricing...", "info");
      await registerLicense({
        args: [
          tokenId,
          address,
          ethers.utils.parseEther(formData.pricing.perpetual),
          ethers.utils.parseEther(formData.pricing.oneMonth),
          ethers.utils.parseEther(formData.pricing.threeMonth),
          ethers.utils.parseEther(formData.pricing.sixMonth),
          ethers.utils.parseEther(formData.pricing.oneYear),
        ],
      });

      // Step 5: Register for verification
      addNotification("Registering for verification...", "info");
      await registerVerification({
        args: [tokenId, address, contentIpfsHash, formData.category],
      });

      addNotification("NFT minted successfully! 🎉", "success");
      navigate(`/content/${tokenId.toString()}`);
    } catch (error) {
      console.error("Mint error:", error);
      addNotification(error.message || "Failed to mint NFT", "error");
    } finally {
      setIsUploading(false);
    }
  };

  if (!address) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Connect Wallet</h2>
        <p className="text-gray-400">Please connect your wallet to mint NFTs</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8 max-w-4xl"
    >
      <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
        Mint Content NFT
      </h1>
      <p className="text-gray-400 mb-8">
        Create a unique NFT with licensing options
      </p>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s
                  ? "bg-purple-600 text-white"
                  : "bg-gray-700 text-gray-400"
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div
                className={`w-20 h-1 ${
                  step > s ? "bg-purple-600" : "bg-gray-700"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Upload Content */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Content File *
            </label>
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center hover:border-purple-500 transition">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="contentFile"
                accept="image/*,video/*,audio/*,.pdf,.zip"
              />
              <label htmlFor="contentFile" className="cursor-pointer">
                {contentPreview ? (
                  <div className="mb-4">
                    {formData.contentFile?.type.startsWith("image/") && (
                      <img
                        src={contentPreview}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg"
                      />
                    )}
                    {formData.contentFile?.type.startsWith("video/") && (
                      <video
                        src={contentPreview}
                        controls
                        className="max-h-64 mx-auto rounded-lg"
                      />
                    )}
                  </div>
                ) : (
                  <div className="text-6xl mb-4">📁</div>
                )}
                <p className="text-lg font-semibold mb-2">
                  {formData.contentFile
                    ? formData.contentFile.name
                    : "Upload Content"}
                </p>
                <p className="text-sm text-gray-400">
                  Click to browse or drag and drop
                </p>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter content title"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your content..."
              rows={4}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
            >
              {CONTENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Royalty Percentage
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                name="royaltyPercentage"
                value={formData.royaltyPercentage}
                onChange={handleInputChange}
                min="0"
                max="1000"
                step="50"
                className="flex-grow"
              />
              <span className="text-purple-400 font-semibold w-16">
                {(formData.royaltyPercentage / 100).toFixed(1)}%
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Royalty you'll earn on secondary sales
            </p>
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={
              !formData.contentFile || !formData.title || !formData.description
            }
            className="w-full bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Next: Set Pricing
          </button>
        </div>
      )}

      {/* Step 2: Pricing */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-4">
            <p className="text-blue-300 text-sm">
              💡 Set different prices for various license durations. Users can
              choose what suits them best!
            </p>
          </div>

          {[
            {
              key: "perpetual",
              label: "Perpetual License",
              desc: "Lifetime access",
            },
            {
              key: "oneMonth",
              label: "1 Month License",
              desc: "30 days access",
            },
            {
              key: "threeMonth",
              label: "3 Months License",
              desc: "90 days access",
            },
            {
              key: "sixMonth",
              label: "6 Months License",
              desc: "180 days access",
            },
            {
              key: "oneYear",
              label: "1 Year License",
              desc: "365 days access",
            },
          ].map((item) => (
            <div key={item.key}>
              <label className="block text-sm font-medium mb-2">
                {item.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  name={item.key}
                  value={formData.pricing[item.key]}
                  onChange={handlePricingChange}
                  placeholder="0.0"
                  step="0.01"
                  min="0"
                  className="flex-grow bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
                />
                <span className="text-gray-400 font-mono">ETH</span>
              </div>
              <p className="text-sm text-gray-400 mt-1">{item.desc}</p>
            </div>
          ))}

          <button
            onClick={applyRecommendedPricing}
            className="w-full bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm transition"
          >
            Apply Recommended Pricing
          </button>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(1)}
              className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="flex-1 bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition"
            >
              Next: Review
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
            <h3 className="text-xl font-bold mb-4">Review Your NFT</h3>

            <div>
              <p className="text-gray-400 text-sm">Title</p>
              <p className="font-semibold">{formData.title}</p>
            </div>

            <div>
              <p className="text-gray-400 text-sm">Description</p>
              <p>{formData.description}</p>
            </div>

            <div>
              <p className="text-gray-400 text-sm">Category</p>
              <p>{formData.category}</p>
            </div>

            <div>
              <p className="text-gray-400 text-sm">Royalty</p>
              <p>{(formData.royaltyPercentage / 100).toFixed(1)}%</p>
            </div>

            <div>
              <p className="text-gray-400 text-sm mb-2">License Pricing</p>
              {Object.entries(formData.pricing).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="capitalize">
                    {key.replace(/([A-Z])/g, " $1")}
                  </span>
                  <span>{value} ETH</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-yellow-300 text-sm">
              ⚠️ <strong>Important:</strong> Once minted, the NFT cannot be
              deleted. Make sure all information is correct!
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(2)}
              disabled={isUploading || minting}
              className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition disabled:opacity-50"
            >
              Back
            </button>
            <button
              onClick={handleMint}
              disabled={isUploading || minting}
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isUploading || minting ? "Minting..." : "Mint NFT"}
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MintNFT;
