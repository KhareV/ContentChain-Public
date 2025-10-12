import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Upload,
  Image as ImageIcon,
  Loader,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useContractWrite, useWaitForTransaction, useAccount } from "wagmi";
import { parseEther } from "viem";
import { usePinata } from "../hooks/usePinata";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/contract";

const UploadModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    licenseType: "0",
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploadStep, setUploadStep] = useState("form"); // form, ipfs, blockchain, success, error

  const { address } = useAccount(); // Get wallet address

  const {
    uploadToPinata,
    loading: ipfsLoading,
    error: ipfsError,
  } = usePinata();

  // Contract write for uploading content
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
        creator: address, // Add wallet address as creator
        licenseType: formData.licenseType,
      };

      const { ipfsHash, metadataHash } = await uploadToPinata(file, metadata);

      if (!ipfsHash || !metadataHash) {
        throw new Error("Failed to upload to IPFS");
      }

      // Step 2: Upload to blockchain
      setUploadStep("blockchain");

      uploadContent({
        args: [
          ipfsHash,
          metadataHash,
          formData.title,
          parseEther(formData.price),
          parseInt(formData.licenseType),
        ],
      });
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStep("error");
    }
  };

  // Monitor transaction status
  React.useEffect(() => {
    if (isTxSuccess) {
      setUploadStep("success");
      setTimeout(() => {
        handleClose();
      }, 3000);
    }
  }, [isTxSuccess]);

  // Reset and close modal
  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      price: "",
      licenseType: "0",
    });
    setFile(null);
    setFilePreview(null);
    setUploadStep("form");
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
              </div>
            )}

            {/* Blockchain Transaction Progress */}
            {uploadStep === "blockchain" && (
              <div className="text-center py-12">
                <Loader className="w-16 h-16 text-purple-400 animate-spin mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Processing Transaction
                </h3>
                <p className="text-gray-400">
                  Confirm the transaction in your wallet...
                </p>
              </div>
            )}

            {/* Success */}
            {uploadStep === "success" && (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Upload Successful!
                </h3>
                <p className="text-gray-400">
                  Your content is now available on the marketplace.
                </p>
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
