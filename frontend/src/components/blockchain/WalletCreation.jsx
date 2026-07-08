import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Shield, Copy, Check, ExternalLink, User } from "lucide-react";

const WalletCreation = ({
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [copied, setCopied] = useState({});

  useEffect(() => {
    if (isActive && isViewingRealData && realTransactionData) {
      const realWallet = {
        address: realTransactionData.from,
      };
      if (onComplete) {
        setTimeout(() => onComplete(realWallet), 0);
      }
    }
  }, [isActive, isViewingRealData, realTransactionData, onComplete]);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied({ ...copied, [key]: true });
    setTimeout(() => setCopied({ ...copied, [key]: false }), 2000);
  };

  const openInEtherscan = (address) => {
    window.open(`https://sepolia.etherscan.io/address/${address}`, "_blank");
  };

  // Only show content if viewing real data
  if (!isViewingRealData || !realTransactionData) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-purple-500/30">
            <Key className="w-10 h-10 text-purple-400" />
          </div>
          <h3 className="text-2xl font-bold gradient-text mb-2">
            Wallet Information
          </h3>
          <p className="text-gray-400">
            Select a transaction to view wallet details
          </p>
        </motion.div>

        <div className="glass-dark p-8 rounded-xl border-2 border-purple-500/20">
          <div className="text-center">
            <Shield className="w-16 h-16 text-purple-400/50 mx-auto mb-4" />
            <p className="text-gray-400 text-sm">
              Click on any transaction from the list below to see the actual
              sender's wallet information
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark p-4 rounded-xl border-2 border-purple-500/50 bg-purple-500/10"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-purple-300">
              🎯 Real Transaction Sender's Wallet
            </h4>
            <p className="text-xs text-gray-400">
              This wallet initiated the actual transaction on Sepolia testnet
            </p>
          </div>
        </div>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-purple-500/30">
          <User className="w-10 h-10 text-purple-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">Sender Wallet</h3>
        <p className="text-gray-400">Ethereum Address on Sepolia Testnet</p>
      </motion.div>

      {/* Wallet Address */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        {/* Address */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="glass-dark p-6 rounded-xl border-2 border-green-500/30"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-green-400" />
              <span className="text-sm font-bold text-green-400">
                Wallet Address
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  copyToClipboard(realTransactionData.from, "address")
                }
                className="p-1.5 hover:bg-green-500/20 rounded-lg transition-colors"
                title="Copy address"
              >
                {copied.address ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-green-400" />
                )}
              </button>
              <button
                onClick={() => openInEtherscan(realTransactionData.from)}
                className="p-1.5 hover:bg-blue-500/20 rounded-lg transition-colors"
                title="View on Etherscan"
              >
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          </div>
          <p className="text-lg font-mono text-green-300 break-all mb-4">
            {realTransactionData.from}
          </p>
          <div className="pt-3 border-t border-green-500/20">
            <p className="text-xs text-gray-400">
              This is the Ethereum address that initiated the transaction
            </p>
          </div>
        </motion.div>

        {/* Transaction Details */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-dark p-6 rounded-xl border-2 border-purple-500/30"
        >
          <h4 className="text-sm font-bold text-purple-400 mb-4 flex items-center gap-2">
            <Key className="w-4 h-4" />
            Transaction Context
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500 text-xs mb-1">Transaction Hash</p>
              <p className="text-white font-mono text-xs break-all">
                {realTransactionData.hash.slice(0, 20)}...
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">Block Number</p>
              <p className="text-blue-400 font-bold">
                #{realTransactionData.blockNumber}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">To Address</p>
              <p className="text-white font-mono text-xs break-all">
                {realTransactionData.to.slice(0, 10)}...
                {realTransactionData.to.slice(-8)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">Value</p>
              <p className="text-green-400 font-bold">
                {(realTransactionData.value / 1e18).toFixed(4)} ETH
              </p>
            </div>
            {realTransactionData.timestamp && (
              <div className="col-span-2">
                <p className="text-gray-500 text-xs mb-1">Timestamp</p>
                <p className="text-gray-300 text-xs">
                  {new Date(
                    realTransactionData.timestamp * 1000
                  ).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Address Information */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-dark p-5 rounded-xl"
        >
          <h4 className="text-sm font-bold text-purple-400 mb-3">
            About Ethereum Addresses
          </h4>
          <div className="space-y-2 text-xs text-gray-300">
            <div className="flex items-start gap-2">
              <span className="text-purple-400">•</span>
              <span>42 characters long (0x + 40 hexadecimal characters)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-400">•</span>
              <span>
                Derived from the last 20 bytes of the Keccak-256 hash of the
                public key
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-400">•</span>
              <span>Can receive ETH and interact with smart contracts</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-400">•</span>
              <span>
                This address is the "from" field in the selected transaction
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default WalletCreation;
