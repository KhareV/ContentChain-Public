import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingCart,
  Clock,
  Infinity,
  DollarSign,
  Check,
  AlertCircle,
  Loader,
  Shield,
  Calendar,
} from "lucide-react";
import { formatEther } from "../utils/formatters";
import {
  useIntegratedPurchase,
  LICENSE_DURATIONS,
  LICENSE_DURATION_LABELS,
  LICENSE_DURATION_DESCRIPTIONS,
} from "../hooks/useIntegratedPurchase";
import { useContractRead } from "wagmi";
import { LicenseManagerABI } from "../contracts/LicenseManager";
import deploymentInfo from "../contracts/deploymentInfo.json";
import { parseEther } from "viem";

const LICENSE_MANAGER_ADDRESS = deploymentInfo.LicenseManager.address;

/**
 * PurchaseModal Component
 * Allows users to choose between:
 * 1. Perpetual license (ContentMarketplace)
 * 2. Time-limited licenses (LicenseManager)
 */
const PurchaseModal = ({ isOpen, onClose, content, onSuccess }) => {
  const [selectedDuration, setSelectedDuration] = useState(null);
  const { purchase, isLoading, isSuccess, state } = useIntegratedPurchase();

  // Fetch LicenseManager pricing for this content
  const { data: licenseManagerPricing } = useContractRead({
    address: LICENSE_MANAGER_ADDRESS,
    abi: LicenseManagerABI,
    functionName: "getContentPricing",
    args: [content?.id],
    enabled: !!content?.id && isOpen,
  });

  // Debug: Log pricing data
  useEffect(() => {
    if (content?.id) {
      console.log(
        "Querying LicenseManager for Content ID:",
        content.id.toString()
      );
    }
    if (licenseManagerPricing) {
      console.log("LicenseManager Pricing:", {
        perpetualPrice: licenseManagerPricing.perpetualPrice?.toString(),
        oneYearPrice: licenseManagerPricing.oneYearPrice?.toString(),
        sixMonthPrice: licenseManagerPricing.sixMonthPrice?.toString(),
        threeMonthPrice: licenseManagerPricing.threeMonthPrice?.toString(),
        oneMonthPrice: licenseManagerPricing.oneMonthPrice?.toString(),
      });
    }
  }, [content?.id, licenseManagerPricing]);

  // License options with pricing
  const licenseOptions = [
    {
      duration: undefined, // undefined = use ContentMarketplace
      label: "Perpetual License",
      description: "Lifetime access to this content",
      price: content?.price,
      icon: Infinity,
      gradient: "from-purple-600 to-pink-600",
      recommended: true,
      source: "ContentMarketplace",
    },
    ...(licenseManagerPricing &&
    licenseManagerPricing.oneMonthPrice &&
    Number(licenseManagerPricing.oneMonthPrice) > 0
      ? [
          {
            duration: LICENSE_DURATIONS.ONE_MONTH,
            label: LICENSE_DURATION_LABELS[1],
            description: LICENSE_DURATION_DESCRIPTIONS[1],
            price: licenseManagerPricing.oneMonthPrice,
            icon: Clock,
            gradient: "from-green-600 to-emerald-600",
            source: "LicenseManager",
          },
        ]
      : []),
    ...(licenseManagerPricing &&
    licenseManagerPricing.threeMonthPrice &&
    Number(licenseManagerPricing.threeMonthPrice) > 0
      ? [
          {
            duration: LICENSE_DURATIONS.THREE_MONTHS,
            label: LICENSE_DURATION_LABELS[2],
            description: LICENSE_DURATION_DESCRIPTIONS[2],
            price: licenseManagerPricing.threeMonthPrice,
            icon: Calendar,
            gradient: "from-yellow-600 to-orange-600",
            source: "LicenseManager",
          },
        ]
      : []),
    ...(licenseManagerPricing &&
    licenseManagerPricing.sixMonthPrice &&
    Number(licenseManagerPricing.sixMonthPrice) > 0
      ? [
          {
            duration: LICENSE_DURATIONS.SIX_MONTHS,
            label: LICENSE_DURATION_LABELS[3],
            description: LICENSE_DURATION_DESCRIPTIONS[3],
            price: licenseManagerPricing.sixMonthPrice,
            icon: Calendar,
            gradient: "from-orange-600 to-red-600",
            source: "LicenseManager",
          },
        ]
      : []),
    ...(licenseManagerPricing &&
    licenseManagerPricing.oneYearPrice &&
    Number(licenseManagerPricing.oneYearPrice) > 0
      ? [
          {
            duration: LICENSE_DURATIONS.ONE_YEAR,
            label: LICENSE_DURATION_LABELS[4],
            description: LICENSE_DURATION_DESCRIPTIONS[4],
            price: licenseManagerPricing.oneYearPrice,
            icon: Calendar,
            gradient: "from-red-600 to-pink-600",
            source: "LicenseManager",
          },
        ]
      : []),
  ];

  const selectedOption = licenseOptions.find(
    (opt) => opt.duration === selectedDuration
  );

  useEffect(() => {
    if (isSuccess) {
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 2000);
    }
  }, [isSuccess, onSuccess, onClose]);

  const handlePurchase = async () => {
    if (!selectedOption) return;

    await purchase({
      contentId: content.id,
      price: selectedOption.price,
      duration: selectedOption.duration,
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-2 border-purple-500/30 shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-purple-500/30 p-6 flex items-center justify-between z-10">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <ShoppingCart className="w-7 h-7 text-purple-400" />
                Purchase License
              </h2>
              <p className="text-gray-400 mt-1 font-semibold">
                {content?.title}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Success State */}
            {isSuccess && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-2 border-green-500/50 rounded-xl p-6 mb-6 text-center"
              >
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">
                  Purchase Successful!
                </h3>
                <p className="text-green-300 font-semibold">
                  License acquired via {selectedOption?.source}
                </p>
              </motion.div>
            )}

            {/* Error State */}
            {state.step === "error" && state.error && (
              <div className="bg-red-600/20 border-2 border-red-500/50 rounded-xl p-4 mb-6 flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="text-white font-bold mb-1">Purchase Failed</h4>
                  <p className="text-red-300 text-sm">{state.error}</p>
                </div>
              </div>
            )}

            {/* License Options */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-400" />
                Choose Your License Type
              </h3>

              {/* Info message when only Perpetual is available */}
              {licenseOptions.length === 1 && (
                <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-300">
                    This content currently only offers perpetual licenses.
                    Time-limited licenses (1 Month, 3 Months, etc.) may become
                    available later.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {licenseOptions.map((option, index) => {
                  const Icon = option.icon;
                  const isSelected = selectedDuration === option.duration;

                  return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedDuration(option.duration)}
                      className={`relative p-6 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? "border-purple-500 bg-purple-500/10"
                          : "border-gray-700 hover:border-gray-600 bg-gray-800/50"
                      }`}
                    >
                      {/* Recommended Badge */}
                      {option.recommended && (
                        <div className="absolute -top-3 -right-3 px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-black rounded-full">
                          RECOMMENDED
                        </div>
                      )}

                      {/* Selected Indicator */}
                      {isSelected && (
                        <div className="absolute top-4 right-4 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}

                      {/* Icon & Label */}
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${option.gradient} flex items-center justify-center flex-shrink-0`}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-white font-bold text-lg">
                            {option.label}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1">
                            via {option.source}
                          </p>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-gray-400 text-sm mb-4">
                        {option.description}
                      </p>

                      {/* Price */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                        <span className="text-gray-400 text-sm font-semibold">
                          Price
                        </span>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-400" />
                          <span className="text-white font-black text-xl">
                            {formatEther(option.price)} ETH
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Selected License Summary */}
            {selectedOption && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-xl p-6 border border-purple-500/30 mb-6"
              >
                <h4 className="text-white font-bold mb-4">Order Summary</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">License Type</span>
                    <span className="text-white font-bold">
                      {selectedOption.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Contract</span>
                    <span className="text-purple-400 font-mono text-sm">
                      {selectedOption.source}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Content</span>
                    <span className="text-white font-semibold">
                      {content?.title}
                    </span>
                  </div>
                  <div className="h-px bg-gray-700 my-2"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-bold text-lg">
                      Total Price
                    </span>
                    <span className="text-green-400 font-black text-2xl">
                      {formatEther(selectedOption.price)} ETH
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 pt-2">
                    * Includes 10% platform fee. Creator receives 90% of the
                    sale.
                  </div>
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-6 py-4 glass-card hover:glass rounded-xl font-bold text-gray-400 hover:text-white transition-all border border-gray-700 hover:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handlePurchase}
                disabled={!selectedOption || isLoading || isSuccess}
                className={`flex-1 px-6 py-4 rounded-xl font-black text-lg flex items-center justify-center gap-3 transition-all ${
                  selectedOption && !isLoading && !isSuccess
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-2xl shadow-purple-500/50"
                    : "bg-gray-700 text-gray-500 cursor-not-allowed"
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader className="w-6 h-6 animate-spin" />
                    Processing...
                  </>
                ) : isSuccess ? (
                  <>
                    <Check className="w-6 h-6" />
                    Success!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-6 h-6" />
                    Purchase License
                  </>
                )}
              </button>
            </div>

            {/* Info */}
            <div className="mt-4 text-center text-xs text-gray-500">
              <p>
                By purchasing, you agree to the license terms. Your ownership
                will be recorded on-chain.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PurchaseModal;
