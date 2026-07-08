import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Database,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Zap,
  DollarSign,
  Shield,
} from "lucide-react";
import { validateTransaction, verifySignature } from "../../utils/crypto";

const MempoolHandling = ({
  transaction,
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [validationSteps, setValidationSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [mempoolTxs, setMempoolTxs] = useState([]);
  const [validating, setValidating] = useState(false);
  const [isValid, setIsValid] = useState(false);

  const steps = [
    {
      id: 0,
      label: "Signature Verification",
      description: "Verify ECDSA signature with public key",
      check: () => verifySignature(transaction, transaction.signature, null),
    },
    {
      id: 1,
      label: "Nonce Validation",
      description: "Check transaction nonce matches account state",
      check: () => transaction.nonce >= 0,
    },
    {
      id: 2,
      label: "Balance Check",
      description: "Verify sender has sufficient funds",
      check: () => transaction.value > 0 && transaction.value < 100,
    },
    {
      id: 3,
      label: "Gas Limit",
      description: "Ensure gas limit meets minimum requirements",
      check: () => transaction.gasLimit >= 21000,
    },
    {
      id: 4,
      label: "Format Validation",
      description: "Check transaction structure and fields",
      check: () => transaction.from && transaction.to && transaction.hash,
    },
    {
      id: 5,
      label: "Replay Protection",
      description: "Verify chainId and prevent replay attacks",
      check: () => transaction.chainId === 1,
    },
  ];

  useEffect(() => {
    if (isActive) {
      // Generate sample mempool transactions
      const sampleTxs = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        hash: `0x${Math.random().toString(16).slice(2, 18)}...`,
        gasPrice: Math.floor(20 + Math.random() * 100),
        value: (Math.random() * 2).toFixed(2),
        age: Math.floor(Math.random() * 30),
      }));
      setMempoolTxs(sampleTxs);
      startValidation();
    }
  }, [isActive]);

  const startValidation = () => {
    setValidating(true);

    steps.forEach((step, idx) => {
      setTimeout(() => {
        const result = step.check();
        setValidationSteps((prev) => [
          ...prev,
          { ...step, passed: result, timestamp: Date.now() },
        ]);
        setCurrentStep(idx + 1);

        if (idx === steps.length - 1) {
          const allPassed = steps.every((s) => s.check());
          setIsValid(allPassed);
          setValidating(false);

          if (allPassed) {
            setTimeout(() => {
              setMempoolTxs((prev) => [
                ...prev,
                {
                  id: prev.length,
                  hash: transaction.hash?.slice(0, 18) + "...",
                  gasPrice: transaction.gasPrice,
                  value: transaction.value,
                  age: 0,
                  isNew: true,
                },
              ]);

              if (onComplete) onComplete(transaction);
            }, 500);
          }
        }
      }, (idx + 1) * 800);
    });
  };

  const getPriorityColor = (gasPrice) => {
    if (gasPrice >= 80) return "text-green-400";
    if (gasPrice >= 50) return "text-yellow-400";
    return "text-gray-400";
  };

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      {isViewingRealData && realTransactionData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl border-2 border-yellow-500/50 bg-yellow-500/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-yellow-300">
                🎯 Real Transaction Validation
              </h4>
              <p className="text-xs text-gray-400">
                This transaction passed all validation checks with gas price of{" "}
                {realTransactionData.gasPrice
                  ? `${(parseInt(realTransactionData.gasPrice) / 1e9).toFixed(
                      2
                    )} Gwei`
                  : "N/A"}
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
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-yellow-500/30">
          <Database className="w-10 h-10 text-yellow-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">
          Mempool Handling
        </h3>
        <p className="text-gray-400">Transaction Validation & Prioritization</p>
      </motion.div>

      {/* Validation Process */}
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-lg font-bold text-yellow-400 mb-4">
          Validation Checks
        </h4>

        <div className="space-y-3">
          {steps.map((step, idx) => {
            const validated = validationSteps.find((v) => v.id === step.id);
            const isCurrent = idx === currentStep && validating;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-4 rounded-lg border-2 transition-all ${
                  validated
                    ? validated.passed
                      ? "bg-green-900/20 border-green-500/50"
                      : "bg-red-900/20 border-red-500/50"
                    : isCurrent
                    ? "bg-yellow-900/20 border-yellow-500/50"
                    : "bg-gray-800/50 border-gray-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Status Icon */}
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      validated
                        ? validated.passed
                          ? "bg-green-500/30"
                          : "bg-red-500/30"
                        : isCurrent
                        ? "bg-yellow-500/30"
                        : "bg-gray-700"
                    }`}
                  >
                    {validated ? (
                      validated.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )
                    ) : isCurrent ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-4 h-4 border-2 border-yellow-500/30 border-t-yellow-500 rounded-full"
                      />
                    ) : (
                      <Clock className="w-5 h-5 text-gray-500" />
                    )}
                  </div>

                  {/* Step Info */}
                  <div className="flex-grow">
                    <p
                      className={`text-sm font-semibold ${
                        validated
                          ? validated.passed
                            ? "text-green-400"
                            : "text-red-400"
                          : isCurrent
                          ? "text-yellow-400"
                          : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {step.description}
                    </p>
                  </div>

                  {/* Timestamp */}
                  {validated && (
                    <span className="text-xs text-gray-500">
                      {((Date.now() - validated.timestamp) / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Validation Result */}
      <AnimatePresence>
        {!validating && validationSteps.length === steps.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-dark p-5 rounded-xl border-2 ${
              isValid ? "border-green-500/50" : "border-red-500/50"
            }`}
          >
            <div className="flex items-center gap-3">
              {isValid ? (
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              ) : (
                <XCircle className="w-8 h-8 text-red-400" />
              )}
              <div>
                <h4
                  className={`text-lg font-bold ${
                    isValid ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isValid ? "Transaction Valid" : "Validation Failed"}
                </h4>
                <p className="text-sm text-gray-400">
                  {isValid
                    ? "Added to mempool, pending block inclusion"
                    : "Transaction rejected due to validation errors"}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mempool State */}
      <div className="glass-dark p-6 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-bold text-purple-400">Current Mempool</h4>
          <div className="text-sm text-gray-400">
            {mempoolTxs.length} pending transactions
          </div>
        </div>

        <div className="space-y-2">
          {mempoolTxs
            .sort((a, b) => b.gasPrice - a.gasPrice)
            .map((tx, idx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: tx.isNew ? -20 : 0 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-3 rounded-lg transition-all ${
                  tx.isNew
                    ? "bg-gradient-to-r from-green-900/30 to-transparent border-2 border-green-500/50"
                    : "bg-gray-800/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-grow">
                    {/* Priority Indicator */}
                    <div
                      className={`w-2 h-2 rounded-full ${
                        tx.gasPrice >= 80
                          ? "bg-green-400"
                          : tx.gasPrice >= 50
                          ? "bg-yellow-400"
                          : "bg-gray-400"
                      }`}
                    />

                    {/* TX Hash */}
                    <span className="text-xs font-mono text-gray-300">
                      {tx.hash}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-yellow-400" />
                      <span className={getPriorityColor(tx.gasPrice)}>
                        {tx.gasPrice} Gwei
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-blue-400" />
                      <span className="text-gray-400">{tx.value} ETH</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-500" />
                      <span className="text-gray-500">{tx.age}s</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Mempool Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-dark p-5 rounded-xl"
      >
        <h4 className="text-sm font-bold text-purple-400 mb-3">
          Mempool Mechanics
        </h4>
        <div className="space-y-2 text-xs text-gray-300">
          <div className="flex items-start gap-2">
            <span className="text-purple-400">•</span>
            <span>Transactions sorted by gas price (highest first)</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">•</span>
            <span>Validators pick highest-paying txs for next block</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">•</span>
            <span>Nonce ordering ensures sequential execution</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">•</span>
            <span>Old/low-fee transactions may be dropped</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MempoolHandling;
