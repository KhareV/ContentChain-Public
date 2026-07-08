import React from "react";
import { useNetwork, useSwitchNetwork } from "wagmi";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";

const NetworkChecker = () => {
  const { chain } = useNetwork();
  const { switchNetwork } = useSwitchNetwork();

  // Check if we're on the wrong network
  const isWrongNetwork = chain && chain.id !== 11155111; // Sepolia chain ID

  if (!isWrongNetwork) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4"
      >
        <div className="bg-gradient-to-r from-red-900/95 via-orange-900/95 to-red-900/95 backdrop-blur-xl border-2 border-red-500/50 rounded-2xl p-5 shadow-2xl shadow-red-500/30">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <AlertTriangle className="w-8 h-8 text-red-400 animate-pulse" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                Wrong Network Detected
              </h3>
              <p className="text-red-100 mb-4 text-sm leading-relaxed">
                You're currently connected to{" "}
                <span className="font-bold text-red-300">
                  {chain?.name || "Unknown Network"}
                </span>
                . ContentChain requires the{" "}
                <span className="font-bold text-green-300">
                  Sepolia Testnet
                </span>{" "}
                to function properly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                {switchNetwork && (
                  <button
                    onClick={() => switchNetwork(11155111)}
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/30 hover:scale-105"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Switch to Sepolia
                  </button>
                )}
                <div className="px-4 py-3 bg-gray-800/50 rounded-xl border border-gray-700">
                  <p className="text-xs text-gray-300">
                    <strong className="text-white">Manual Switch:</strong> Open
                    MetaMask → Click network dropdown → Select "Sepolia"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NetworkChecker;
