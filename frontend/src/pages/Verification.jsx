import React, { useState } from "react";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Hooks
import {
  useCreatorVerification,
  useRequestVerification,
  useContentVerification,
  useCreatorContentCount,
} from "../hooks/useContentVerification";
import { useProfileDetails, useProfileExists } from "../hooks/useUserProfile";
import { useNotificationStore } from "../hooks/useNotificationStore";
import { usePinata } from "../hooks/usePinata";

const VERIFICATION_TIERS = [
  {
    level: 0,
    name: "Unverified",
    icon: "⚪",
    requirements: "No verification",
    benefits: ["Basic platform access"],
  },
  {
    level: 1,
    name: "Bronze",
    icon: "🥉",
    requirements: "5+ verified contents",
    benefits: ["Bronze badge", "Priority search placement", "Basic analytics"],
  },
  {
    level: 2,
    name: "Silver",
    icon: "🥈",
    requirements: "20+ verified contents",
    benefits: [
      "Silver badge",
      "Featured in recommendations",
      "Advanced analytics",
      "Lower fees",
    ],
  },
  {
    level: 3,
    name: "Gold",
    icon: "🥇",
    requirements: "50+ verified contents",
    benefits: [
      "Gold badge",
      "Homepage features",
      "Premium analytics",
      "Lowest fees",
      "Direct support",
    ],
  },
  {
    level: 4,
    name: "Platinum",
    icon: "💎",
    requirements: "100+ verified contents",
    benefits: [
      "Platinum badge",
      "VIP status",
      "All platform features",
      "0% platform fees",
      "Priority support",
    ],
  },
];

const VerificationBadge = ({ level, size = "medium" }) => {
  const tier = VERIFICATION_TIERS[level] || VERIFICATION_TIERS[0];
  const sizeClass =
    size === "small" ? "text-2xl" : size === "large" ? "text-6xl" : "text-4xl";

  return (
    <div className="flex flex-col items-center">
      <span className={sizeClass}>{tier.icon}</span>
      <p className={`font-semibold mt-2 ${size === "small" ? "text-sm" : ""}`}>
        {tier.name}
      </p>
    </div>
  );
};

const ContentVerificationCard = ({ tokenId }) => {
  const { verification, isLoading } = useContentVerification(tokenId);

  if (isLoading) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-4 animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-700 rounded w-1/2"></div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 0:
        return "bg-gray-600 text-gray-300"; // Pending
      case 1:
        return "bg-green-600 text-green-100"; // Verified
      case 2:
        return "bg-red-600 text-red-100"; // Flagged
      default:
        return "bg-gray-600 text-gray-300";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Verified";
      case 2:
        return "Flagged";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="bg-gray-800/50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold">Token #{tokenId}</span>
        <span
          className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(
            verification.status
          )}`}
        >
          {getStatusText(verification.status)}
        </span>
      </div>
      <p className="text-sm text-gray-400">
        Category: {verification.category || "Unknown"}
      </p>
      {verification.flagReason && (
        <p className="text-sm text-red-400 mt-2">
          ⚠️ Reason: {verification.flagReason}
        </p>
      )}
    </div>
  );
};

const Verification = () => {
  const { address } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    documents: [],
    message: "",
  });

  // Hooks
  const { profile } = useProfileDetails(address);
  const { exists: hasProfile } = useProfileExists(address);
  const { verification: creatorVerification, isLoading: loadingVerification } =
    useCreatorVerification(address);
  const { contentCount } = useCreatorContentCount(address);
  const { requestVerification, isLoading: requesting } =
    useRequestVerification();
  const { upload: uploadToPinata } = usePinata();

  const currentTier =
    VERIFICATION_TIERS[creatorVerification?.level || 0] ||
    VERIFICATION_TIERS[0];
  const nextTier = VERIFICATION_TIERS[(creatorVerification?.level || 0) + 1];
  const progress =
    nextTier && creatorVerification
      ? (creatorVerification.verifiedCount / parseInt(nextTier.requirements)) *
        100
      : 100;

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setRequestForm((prev) => ({ ...prev, documents: files }));
  };

  const handleRequestVerification = async () => {
    if (requestForm.documents.length === 0) {
      addNotification("Please upload at least one document", "error");
      return;
    }

    try {
      addNotification("Uploading documents...", "info");

      // Upload documents to IPFS
      const uploadPromises = requestForm.documents.map((file) =>
        uploadToPinata(file)
      );
      const uploadResults = await Promise.all(uploadPromises);
      const documentHashes = uploadResults.map((r) => r.IpfsHash);

      // Create metadata
      const metadata = {
        documents: documentHashes,
        message: requestForm.message,
        timestamp: Date.now(),
        requester: address,
      };

      const metadataResult = await uploadToPinata(
        new Blob([JSON.stringify(metadata)], { type: "application/json" })
      );

      // Submit verification request
      addNotification("Submitting verification request...", "info");
      await requestVerification({
        args: [`ipfs://${metadataResult.IpfsHash}`],
      });

      addNotification("Verification request submitted!", "success");
      setShowRequestModal(false);
      setRequestForm({ documents: [], message: "" });
    } catch (error) {
      console.error("Request verification error:", error);
      addNotification(
        error.message || "Failed to submit verification request",
        "error"
      );
    }
  };

  if (!address) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Connect Wallet</h2>
        <p className="text-gray-400">
          Please connect your wallet to view verification status
        </p>
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Create Profile First</h2>
        <p className="text-gray-400 mb-6">
          You need to create a profile before requesting verification
        </p>
        <Link
          to="/create-profile"
          className="inline-block bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg transition"
        >
          Create Profile
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8 max-w-6xl"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
          Creator Verification
        </h1>
        <p className="text-gray-400">
          Earn badges and unlock benefits by growing your verified content
        </p>
      </div>

      {/* Current Status */}
      <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-xl p-8 mb-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex flex-col items-center justify-center">
            <VerificationBadge
              level={creatorVerification?.level || 0}
              size="large"
            />
            <p className="text-gray-400 mt-4">Current Tier</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-400">Verified Content</span>
                <span className="text-sm font-semibold">
                  {creatorVerification?.verifiedCount || 0} /{" "}
                  {nextTier ? parseInt(nextTier.requirements) : "∞"}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-purple-400">
                  {contentCount || 0}
                </p>
                <p className="text-xs text-gray-400">Total Content</p>
              </div>
              <div className="bg-gray-800/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-blue-400">
                  {creatorVerification?.verifiedCount || 0}
                </p>
                <p className="text-xs text-gray-400">Verified</p>
              </div>
            </div>

            {nextTier && (
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                <p className="text-blue-300 text-sm mb-2">
                  🎯 Next Tier: <strong>{nextTier.name}</strong>
                </p>
                <p className="text-xs text-gray-400">
                  {parseInt(nextTier.requirements) -
                    (creatorVerification?.verifiedCount || 0)}{" "}
                  more verified content needed
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Your Current Benefits</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {currentTier.benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-gray-800/50 rounded-lg p-4 flex items-center gap-3"
            >
              <span className="text-2xl">✓</span>
              <p>{benefit}</p>
            </div>
          ))}
        </div>
      </div>

      {/* All Tiers */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">All Verification Tiers</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VERIFICATION_TIERS.slice(1).map((tier) => (
            <motion.div
              key={tier.level}
              whileHover={{ scale: 1.05 }}
              className={`rounded-xl p-6 ${
                tier.level === (creatorVerification?.level || 0)
                  ? "bg-gradient-to-br from-purple-600/30 to-blue-600/30 border-2 border-purple-500"
                  : "bg-gray-800/50"
              }`}
            >
              <div className="text-center mb-4">
                <span className="text-5xl">{tier.icon}</span>
                <h3 className="text-xl font-bold mt-2">{tier.name}</h3>
                <p className="text-sm text-gray-400 mt-1">
                  {tier.requirements}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-300">Benefits:</p>
                {tier.benefits.map((benefit, index) => (
                  <p
                    key={index}
                    className="text-xs text-gray-400 flex items-start gap-2"
                  >
                    <span className="text-purple-400">•</span>
                    {benefit}
                  </p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Request Additional Verification */}
      <div className="bg-gray-800/50 rounded-xl p-8">
        <h2 className="text-2xl font-bold mb-4">Need Manual Verification?</h2>
        <p className="text-gray-400 mb-6">
          If you believe you deserve a higher tier or need manual review, submit
          a verification request with supporting documents.
        </p>

        <button
          onClick={() => setShowRequestModal(true)}
          className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition"
        >
          Request Manual Verification
        </button>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setShowRequestModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-900 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-4">
              Request Manual Verification
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Upload Documents * (ID, certificates, portfolio, etc.)
                </label>
                <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-purple-500 transition">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    id="documents"
                    accept="image/*,.pdf"
                  />
                  <label htmlFor="documents" className="cursor-pointer">
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-sm">
                      {requestForm.documents.length > 0
                        ? `${requestForm.documents.length} file(s) selected`
                        : "Click to upload documents"}
                    </p>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Additional Message (Optional)
                </label>
                <textarea
                  value={requestForm.message}
                  onChange={(e) =>
                    setRequestForm((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  placeholder="Explain why you deserve verification..."
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-yellow-300 text-sm">
                  ⚠️ Manual verification reviews can take 3-5 business days
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowRequestModal(false)}
                  disabled={requesting}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestVerification}
                  disabled={requesting || requestForm.documents.length === 0}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {requesting ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Verification;
