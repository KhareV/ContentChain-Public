import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  DollarSign,
  Zap,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  generateTxHash,
  signTransaction,
  calculateGasCost,
} from "../../utils/crypto";

const TransactionCreation = ({
  wallet,
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [tx, setTx] = useState(null);
  const [signature, setSignature] = useState(null);
  const [signing, setSigning] = useState(false);
  const [formData, setFormData] = useState({
    to: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    value: "0.5",
    gasPrice: "50",
    gasLimit: "21000",
    data: "0x",
  });

  useEffect(() => {
    if (isActive && wallet && !tx) {
      if (isViewingRealData && realTransactionData) {
        // Use real transaction data
        const realTx = {
          from: realTransactionData.from,
          to: realTransactionData.to,
          value: realTransactionData.value,
          nonce: realTransactionData.nonce || 0,
          gasPrice: realTransactionData.gasPrice || 0,
          gasLimit: realTransactionData.gasUsed || 21000,
          data: realTransactionData.input || "0x",
          timestamp: realTransactionData.timestamp,
          chainId: 11155111, // Sepolia
          hash: realTransactionData.hash,
          blockNumber: realTransactionData.blockNumber,
          functionName: realTransactionData.functionName,
        };
        setTx(realTx);
        setSignature({
          v: "Real signature from blockchain",
          r: "0x" + realTransactionData.hash.slice(2, 34),
          s: "0x" + realTransactionData.hash.slice(34, 66),
        });
        if (onComplete) {
          setTimeout(() => onComplete(realTx), 0);
        }
      } else {
        createTransaction();
      }
    }
  }, [isActive, wallet, isViewingRealData, realTransactionData]);

  const createTransaction = () => {
    const transaction = {
      from: wallet.address,
      to: formData.to,
      value: parseFloat(formData.value),
      nonce: Math.floor(Math.random() * 100),
      gasPrice: parseInt(formData.gasPrice),
      gasLimit: parseInt(formData.gasLimit),
      data: formData.data,
      timestamp: Date.now(),
      chainId: 1,
    };

    const txHash = generateTxHash(transaction);
    transaction.hash = txHash;

    setTx(transaction);
    signTransactionWithKey(transaction);
  };

  const signTransactionWithKey = (transaction) => {
    setSigning(true);

    setTimeout(() => {
      const { txHash, signature: sig } = signTransaction(
        transaction,
        wallet.privateKey
      );
      setSignature(sig);
      setSigning(false);

      if (onComplete) {
        onComplete({ ...transaction, signature: sig });
      }
    }, 1500);
  };

  const gasCost = tx ? calculateGasCost(tx.gasLimit, tx.gasPrice) : 0;
  const totalCost = tx ? tx.value + gasCost : 0;

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      {isViewingRealData && realTransactionData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl border-2 border-blue-500/50 bg-blue-500/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-blue-300">
                🎯 Real Transaction Data from Sepolia
              </h4>
              <p className="text-xs text-gray-400">
                Actual transaction: {realTransactionData.functionName} • Gas
                Used: {realTransactionData.gasUsed.toLocaleString()}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-blue-500/30">
          <Send className="w-10 h-10 text-blue-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">
          Transaction Creation
        </h3>
        <p className="text-gray-400">Build and sign transaction with ECDSA</p>
      </motion.div>

      {/* Transaction Form (if no tx yet) */}
      {!tx && wallet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-dark p-6 rounded-xl space-y-4"
        >
          <div>
            <label className="text-sm text-gray-400 mb-2 block">
              To Address
            </label>
            <input
              type="text"
              value={formData.to}
              onChange={(e) => setFormData({ ...formData, to: e.target.value })}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Amount (ETH)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.value}
                onChange={(e) =>
                  setFormData({ ...formData, value: e.target.value })
                }
                className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Gas Price (Gwei)
              </label>
              <input
                type="number"
                value={formData.gasPrice}
                onChange={(e) =>
                  setFormData({ ...formData, gasPrice: e.target.value })
                }
                className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"
              />
            </div>
          </div>

          <button
            onClick={createTransaction}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/50 transition-all"
          >
            Create Transaction
          </button>
        </motion.div>
      )}

      {/* Transaction Details */}
      <AnimatePresence>
        {tx && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Transaction Structure */}
            <div className="glass-dark p-6 rounded-xl">
              <h4 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Transaction Structure
              </h4>

              <div className="space-y-3">
                {[
                  { label: "From", value: tx.from, type: "address" },
                  { label: "To", value: tx.to, type: "address" },
                  {
                    label: "Value",
                    value: `${tx.value} ETH`,
                    icon: DollarSign,
                  },
                  { label: "Nonce", value: tx.nonce },
                  {
                    label: "Gas Price",
                    value: `${tx.gasPrice} Gwei`,
                    icon: Zap,
                  },
                  { label: "Gas Limit", value: tx.gasLimit },
                  { label: "Max Fee", value: `${gasCost.toFixed(6)} ETH` },
                  { label: "Chain ID", value: tx.chainId },
                  { label: "Data", value: tx.data, type: "data" },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg"
                  >
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      {item.icon && <item.icon className="w-4 h-4" />}
                      {item.label}
                    </span>
                    <span
                      className={`text-sm text-white ${
                        item.type === "address" || item.type === "data"
                          ? "font-mono text-xs"
                          : "font-semibold"
                      }`}
                    >
                      {item.type === "address"
                        ? `${item.value.slice(0, 10)}...${item.value.slice(-8)}`
                        : item.value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Transaction Hash */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-dark p-5 rounded-xl border-2 border-cyan-500/30"
            >
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                <span className="text-sm font-bold text-cyan-400">
                  Transaction Hash (Keccak-256)
                </span>
              </div>
              <p className="text-xs font-mono text-cyan-300 break-all leading-relaxed">
                {tx.hash}
              </p>
            </motion.div>

            {/* Signing Process */}
            <div className="glass-dark p-6 rounded-xl">
              <h4 className="text-lg font-bold text-purple-400 mb-4">
                ECDSA Digital Signature
              </h4>

              {signing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 py-4"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full"
                  />
                  <span className="text-purple-300">
                    Signing with private key...
                  </span>
                </motion.div>
              )}

              {signature && !signing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <p className="text-xs text-green-400 font-bold mb-2">
                      r value (32 bytes)
                    </p>
                    <p className="text-xs font-mono text-green-300 break-all">
                      {signature.r}
                    </p>
                  </div>

                  <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <p className="text-xs text-green-400 font-bold mb-2">
                      s value (32 bytes)
                    </p>
                    <p className="text-xs font-mono text-green-300 break-all">
                      {signature.s}
                    </p>
                  </div>

                  <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <p className="text-xs text-green-400 font-bold mb-2">
                      v value (recovery id)
                    </p>
                    <p className="text-xs font-mono text-green-300">
                      {signature.v}
                    </p>
                  </div>

                  <div className="mt-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                    <p className="text-xs text-blue-400 mb-2">
                      Signature proves:
                    </p>
                    <ul className="text-xs text-gray-300 space-y-1 ml-4">
                      <li>• Transaction authorized by private key holder</li>
                      <li>• Message integrity (hash matches signed content)</li>
                      <li>• Non-repudiation (can't deny signing)</li>
                    </ul>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Cost Summary */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="glass-dark p-5 rounded-xl border-2 border-yellow-500/30"
            >
              <h4 className="text-sm font-bold text-yellow-400 mb-3">
                Cost Breakdown
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Transfer Amount:</span>
                  <span className="text-white font-semibold">
                    {tx.value} ETH
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Gas Fee:</span>
                  <span className="text-white font-semibold">
                    {gasCost.toFixed(6)} ETH
                  </span>
                </div>
                <div className="h-px bg-yellow-500/30 my-2" />
                <div className="flex justify-between">
                  <span className="text-yellow-400 font-bold">Total Cost:</span>
                  <span className="text-yellow-300 font-bold">
                    {totalCost.toFixed(6)} ETH
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TransactionCreation;
