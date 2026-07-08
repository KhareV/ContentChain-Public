import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Upload,
  Image as ImageIcon,
  Loader,
  CheckCircle,
  AlertCircle,
  Music,
  Video,
  FileText,
  Box,
  Code,
  Palette,
  Layout,
  Folder,
  Tag,
  Plus,
} from "lucide-react";
import {
  useContractWrite,
  useContractRead,
  useWaitForTransaction,
  useAccount,
} from "wagmi";
import { parseEther } from "viem";
import { usePinata } from "../hooks/usePinata";
import { useMintContentNFT } from "../hooks/useContentNFT";
import { useRegisterContent } from "../hooks/useLicenseManager";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";
import { CONTENT_CATEGORIES, CONTENT_TAGS } from "../utils/constants";

const UploadModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    licenseType: "0",
    category: "other",
    tags: [],
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploadStep, setUploadStep] = useState("form"); // form, ipfs, minting, registering, blockchain, success, error
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [ipfsHashes, setIpfsHashes] = useState({
    ipfsHash: "",
    metadataHash: "",
  });
  const [mintedTokenId, setMintedTokenId] = useState(null);

  const { address } = useAccount(); // Get wallet address

  // Category icon mapping
  const categoryIcons = {
    music: Music,
    video: Video,
    images: ImageIcon,
    documents: FileText,
    "3d-models": Box,
    code: Code,
    art: Palette,
    templates: Layout,
    other: Folder,
  };

  const {
    uploadToPinata,
    loading: ipfsLoading,
    error: ipfsError,
  } = usePinata();

  // NFT Minting
  const {
    mintContent,
    data: mintData,
    isLoading: isMintLoading,
    isSuccess: isMintSuccess,
  } = useMintContentNFT();

  // License Manager Registration
  const {
    registerContent,
    data: registerData,
    isLoading: isRegisterLoading,
    isSuccess: isRegisterSuccess,
  } = useRegisterContent();

  // Monitor LicenseManager registration status
  React.useEffect(() => {
    if (isRegisterSuccess && registerData?.hash) {
      console.log("✅ Content registered with LicenseManager!");
      console.log(
        "🎉 All license types (Perpetual, 1M, 3M, 6M, 1Y) are now available!"
      );

      setUploadStep("success");
      setTimeout(() => {
        handleClose();
      }, 4000);
    }
  }, [isRegisterSuccess, registerData]);

  // Contract write for uploading content to marketplace
  const { write: uploadContent, data: txData } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "uploadContent",
  });

  // Wait for transaction confirmation
  const { isLoading: isTxLoading, isSuccess: isTxSuccess } =
    useWaitForTransaction({
      hash: txData?.hash,
    });

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);

      // Create preview for images
      if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  // Handle drag and drop
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);

      if (droppedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(droppedFile);
      }
    }
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle tag selection
  const toggleTag = (tag) => {
    setFormData((prev) => {
      const tags = prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag];
      return { ...prev, tags };
    });
  };

  // Remove tag
  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file || !formData.title || !formData.description || !formData.price) {
      alert("Please fill in all fields");
      return;
    }

    if (!address) {
      alert("Please connect your wallet first");
      return;
    }

    try {
      // Step 1: Upload to IPFS
      setUploadStep("ipfs");

      const metadata = {
        title: formData.title,
        description: formData.description,
        creator: address,
        licenseType: formData.licenseType,
        category: formData.category,
        tags: formData.tags,
      };

      const { ipfsHash, metadataHash } = await uploadToPinata(file, metadata);

      if (!ipfsHash || !metadataHash) {
        throw new Error("Failed to upload to IPFS");
      }

      // Store IPFS hashes for later steps
      setIpfsHashes({ ipfsHash, metadataHash });

      // Step 2: Mint NFT
      setUploadStep("minting");

      // Mint NFT with all required parameters:
      // contentHash, metadataURI, price, category, royaltyPercentage
      mintContent({
        args: [
          ipfsHash, // contentHash
          metadataHash, // metadataURI
          parseEther(formData.price), // price
          formData.category, // category
          500, // royaltyPercentage (5% = 500 basis points)
        ],
      });
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStep("error");
    }
  };

  // Monitor NFT minting status
  React.useEffect(() => {
    if (isMintSuccess && mintData?.hash) {
      console.log("NFT Minted successfully!", mintData.hash);

      // Step 3: Upload to marketplace first to get the content ID
      setUploadStep("blockchain");

      uploadContent({
        args: [
          ipfsHashes.ipfsHash,
          ipfsHashes.metadataHash,
          formData.title,
          parseEther(formData.price),
          parseInt(formData.licenseType),
        ],
      });
    }
  }, [isMintSuccess, mintData, ipfsHashes, formData]);

  // Fetch contentCount after successful upload
  const { data: contentCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: "contentCount",
    enabled: isTxSuccess && !!txData?.hash,
    watch: false,
  });

  // Monitor transaction status
  React.useEffect(() => {
    if (isTxSuccess && txData?.hash) {
      // Save category to localStorage for the uploaded content
      const timestamp = Date.now();
      localStorage.setItem(
        `pending_category_${timestamp}`,
        JSON.stringify({
          category: formData.category,
          tags: formData.tags,
          title: formData.title,
          txHash: txData.hash,
          nftMinted: true,
          mintTxHash: mintData?.hash,
        })
      );

      console.log("✅ Content uploaded successfully to marketplace!");
    }
  }, [isTxSuccess, txData, formData, mintData]);

  // Monitor contentCount and register with LicenseManager
  React.useEffect(() => {
    if (contentCount && isTxSuccess && txData?.hash) {
      console.log("📝 Registering content ID:", contentCount.toString());

      // Automatically register with LicenseManager
      setUploadStep("registering");

      // Calculate prices based on perpetual price (from formData.price)
      const basePrice = parseEther(formData.price);

      // Register content with all license types
      // Args: contentId, creator, perpetualPrice, oneMonthPrice, threeMonthPrice, sixMonthPrice, oneYearPrice
      registerContent({
        args: [
          contentCount, // contentId
          address, // creator
          basePrice, // PERPETUAL (100%)
          (basePrice * 20n) / 100n, // ONE_MONTH (20%)
          (basePrice * 50n) / 100n, // THREE_MONTHS (50%)
          (basePrice * 75n) / 100n, // SIX_MONTHS (75%)
          (basePrice * 90n) / 100n, // ONE_YEAR (90%)
        ],
      });
    }
  }, [contentCount, isTxSuccess, txData, formData, address]);

  // Reset and close modal
  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      price: "",
      licenseType: "0",
      category: "other",
      tags: [],
    });
    setFile(null);
    setFilePreview(null);
    setUploadStep("form");
    setShowTagDropdown(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border border-purple-500/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-purple-900/95 to-pink-900/95 backdrop-blur-lg px-6 py-4 border-b border-purple-500/20 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Upload Content</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {uploadStep === "form" && (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* File Upload Area */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Content File *
                  </label>
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="border-2 border-dashed border-purple-500/30 rounded-xl p-8 text-center hover:border-purple-500/50 transition-colors cursor-pointer bg-gray-800/50"
                  >
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,video/*,audio/*,.pdf"
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      {filePreview ? (
                        <img
                          src={filePreview}
                          alt="Preview"
                          className="max-h-48 mx-auto rounded-lg mb-4"
                        />
                      ) : (
                        <Upload className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                      )}
                      <p className="text-white font-medium mb-1">
                        {file ? file.name : "Click to upload or drag and drop"}
                      </p>
                      <p className="text-sm text-gray-400">
                        Images, videos, audio, or documents (max 50MB)
                      </p>
                    </label>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter content title"
                    className="w-full px-4 py-3 bg-gray-800/50 border border-purple-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe your content"
                    rows="4"
                    className="w-full px-4 py-3 bg-gray-800/50 border border-purple-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                    required
                  />
                </div>

                {/* Price and License Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Price (ETH) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0.1"
                      step="0.001"
                      min="0.001"
                      className="w-full px-4 py-3 bg-gray-800/50 border border-purple-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      License Type *
                    </label>
                    <select
                      name="licenseType"
                      value={formData.licenseType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-purple-500/20 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                      required
                    >
                      <option value="0">Personal Use</option>
                      <option value="1">Commercial Use</option>
                      <option value="2">Exclusive Rights</option>
                    </select>
                  </div>
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Category *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {CONTENT_CATEGORIES.filter((cat) => cat.id !== "all").map(
                      (category) => {
                        const IconComponent = categoryIcons[category.id];
                        return (
                          <motion.button
                            key={category.id}
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              setFormData({
                                ...formData,
                                category: category.id,
                              })
                            }
                            className={`p-4 rounded-xl border-2 transition-all ${
                              formData.category === category.id
                                ? `bg-gradient-to-br ${category.gradient} border-transparent text-white shadow-lg`
                                : "bg-gray-800/50 border-purple-500/20 text-gray-400 hover:border-purple-500/40"
                            }`}
                          >
                            <div className="flex flex-col items-center gap-2">
                              {IconComponent && (
                                <IconComponent className="w-6 h-6" />
                              )}
                              <span className="text-xs font-bold">
                                {category.name}
                              </span>
                            </div>
                          </motion.button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Tags Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tags (Optional)
                  </label>

                  {/* Selected Tags Display */}
                  {formData.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3 p-3 bg-gray-800/50 rounded-lg border border-purple-500/20">
                      {formData.tags.map((tag) => (
                        <motion.div
                          key={tag}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold rounded-full flex items-center gap-2 shadow-lg"
                        >
                          <Tag className="w-3 h-3" />
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Tag Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowTagDropdown(!showTagDropdown)}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-purple-500/20 rounded-lg text-left text-gray-400 hover:border-purple-500/40 transition-colors flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        {formData.tags.length === 0
                          ? "Select tags..."
                          : `${formData.tags.length} tag${
                              formData.tags.length > 1 ? "s" : ""
                            } selected`}
                      </span>
                      <motion.div
                        animate={{ rotate: showTagDropdown ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <X className="w-4 h-4" />
                      </motion.div>
                    </button>

                    {/* Tag Dropdown Menu */}
                    <AnimatePresence>
                      {showTagDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-50 w-full mt-2 bg-gray-800 border border-purple-500/30 rounded-lg shadow-2xl max-h-64 overflow-y-auto"
                        >
                          <div className="p-2">
                            <div className="grid grid-cols-2 gap-2">
                              {CONTENT_TAGS.map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => toggleTag(tag)}
                                  className={`px-3 py-2 rounded-lg text-xs font-bold text-left transition-all ${
                                    formData.tags.includes(tag)
                                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg"
                                      : "bg-gray-700/50 text-gray-300 hover:bg-gray-700 hover:text-white"
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    {formData.tags.includes(tag) && (
                                      <CheckCircle className="w-3 h-3" />
                                    )}
                                    <span>{tag}</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    Select relevant tags to help users discover your content
                    (max 5 recommended)
                  </p>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-lg shadow-lg shadow-purple-500/30 transition-all"
                >
                  Upload Content
                </motion.button>
              </form>
            )}

            {/* IPFS Upload Progress */}
            {uploadStep === "ipfs" && (
              <div className="text-center py-12">
                <Loader className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Uploading to IPFS
                </h3>
                <p className="text-gray-400">
                  Please wait while we upload your content...
                </p>
                <div className="mt-4 text-sm text-gray-500">Step 1 of 4</div>
              </div>
            )}

            {/* NFT Minting Progress */}
            {uploadStep === "minting" && (
              <div className="text-center py-12">
                <Loader className="w-16 h-16 text-blue-400 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Minting NFT
                </h3>
                <p className="text-gray-400">
                  Creating your content NFT on the blockchain...
                </p>
                <p className="text-sm text-purple-400 mt-2">
                  Confirm the transaction in your wallet
                </p>
                <div className="mt-4 text-sm text-gray-500">Step 2 of 4</div>
              </div>
            )}

            {/* Blockchain Transaction Progress */}
            {uploadStep === "blockchain" && (
              <div className="text-center py-12">
                <Loader className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Publishing to Marketplace
                </h3>
                <p className="text-gray-400">
                  Listing your content on the marketplace...
                </p>
                <p className="text-sm text-purple-400 mt-2">
                  Confirm the transaction in your wallet
                </p>
                <div className="mt-4 text-sm text-gray-500">Step 3 of 4</div>
              </div>
            )}

            {/* License Registration Progress */}
            {uploadStep === "registering" && (
              <div className="text-center py-12">
                <Loader className="w-16 h-16 text-green-400 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Registering License Types
                </h3>
                <p className="text-gray-400">
                  Setting up all license options (Perpetual, 1M, 3M, 6M, 1Y)...
                </p>
                <p className="text-sm text-purple-400 mt-2">
                  Confirm the transaction in your wallet
                </p>
                <div className="mt-4 text-sm text-gray-500">Step 4 of 4</div>
                <div className="mt-4 space-y-1 text-xs text-gray-400">
                  <div>✓ Perpetual License: 100% of base price</div>
                  <div>✓ 1 Year License: 90% of base price</div>
                  <div>✓ 6 Months License: 75% of base price</div>
                  <div>✓ 3 Months License: 50% of base price</div>
                  <div>✓ 1 Month License: 20% of base price</div>
                </div>
              </div>
            )}

            {/* Success */}
            {uploadStep === "success" && (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Upload Successful!
                </h3>
                <p className="text-gray-400 mb-2">
                  Your content NFT has been minted and is now available on the
                  marketplace with all license types!
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>✓ Uploaded to IPFS</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>✓ NFT Minted</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>✓ Listed on Marketplace</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span>✓ License Types Registered</span>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-xs text-green-300">
                    🎉 <strong>All license types available:</strong> Perpetual,
                    1 Month, 3 Months, 6 Months, and 1 Year!
                  </p>
                </div>
              </div>
            )}

            {/* Error */}
            {uploadStep === "error" && (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Upload Failed
                </h3>
                <p className="text-gray-400 mb-4">
                  {ipfsError || "Something went wrong. Please try again."}
                </p>
                <button
                  onClick={() => setUploadStep("form")}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-lg transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UploadModal;
