import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Box, Binary, GitBranch, CheckCircle2, Hash } from "lucide-react";
import {
  buildMerkleTree,
  calculateMerkleRoot,
  generateTxHash,
  simpleHash,
} from "../../utils/crypto";

const BlockFormation = ({
  blockData,
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [block, setBlock] = useState(null);
  const [merkleTree, setMerkleTree] = useState(null);
  const [buildingSteps, setBuildingSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [complete, setComplete] = useState(false);

  const steps = [
    { id: 0, label: "Collect Transactions", icon: Box },
    { id: 1, label: "Generate TX Hashes", icon: Hash },
    { id: 2, label: "Build Merkle Tree", icon: GitBranch },
    { id: 3, label: "Calculate Root", icon: Binary },
    { id: 4, label: "Create Block Header", icon: Box },
    { id: 5, label: "Mine Block Hash", icon: CheckCircle2 },
  ];

  useEffect(() => {
    if (isActive && blockData) {
      if (isViewingRealData && realTransactionData) {
        buildRealBlock();
      } else {
        buildBlock();
      }
    }
  }, [isActive, blockData, isViewingRealData, realTransactionData]);

  const buildRealBlock = async () => {
    // Use actual block data from the real transaction
    setTimeout(() => {
      setBuildingSteps([0, 1, 2, 3, 4, 5]);
      setCurrentStep(5);

      // Create a realistic Merkle tree with the real transaction
      const txHashes = [
        realTransactionData.hash,
        ...Array.from(
          { length: 3 },
          () =>
            "0x" +
            Array.from({ length: 64 }, () =>
              Math.floor(Math.random() * 16).toString(16)
            ).join("")
        ),
      ];

      const tree = buildMerkleTree(txHashes);
      setMerkleTree(tree);

      const realBlock = {
        number: parseInt(realTransactionData.blockNumber),
        timestamp: realTransactionData.timestamp,
        previousHash: blockData?.parentHash || "0x" + "0".repeat(64),
        merkleRoot: tree.root,
        nonce: blockData?.nonce || 0,
        difficulty: 15, // Sepolia difficulty
        validator: realTransactionData.to || "Sepolia Validator",
        transactions: txHashes.map((hash, i) => ({
          hash,
          from:
            i === 0
              ? realTransactionData.from
              : "0x" + Math.random().toString(16).slice(2, 42),
          to:
            i === 0
              ? realTransactionData.to
              : "0x" + Math.random().toString(16).slice(2, 42),
          value: i === 0 ? realTransactionData.value : Math.random() * 0.1,
        })),
        gasUsed: realTransactionData.gasUsed,
        gasLimit: 30000000, // Sepolia gas limit
      };

      const blockHash = simpleHash(
        JSON.stringify({
          number: realBlock.number,
          timestamp: realBlock.timestamp,
          merkleRoot: realBlock.merkleRoot,
          nonce: realBlock.nonce,
        })
      );
      realBlock.hash = blockHash;

      setBlock(realBlock);
      setComplete(true);

      if (onComplete) {
        onComplete(realBlock);
      }
    }, 1000);
  };

  const buildBlock = async () => {
    // Step 0: Collect transactions
    setTimeout(() => {
      setBuildingSteps((prev) => [...prev, 0]);
      setCurrentStep(1);
    }, 500);

    // Step 1: Generate transaction hashes
    setTimeout(() => {
      const txHashes = Array.from(
        { length: 4 },
        () =>
          "0x" +
          Array.from({ length: 64 }, () =>
            Math.floor(Math.random() * 16).toString(16)
          ).join("")
      );

      setBuildingSteps((prev) => [...prev, 1]);
      setCurrentStep(2);

      // Step 2: Build Merkle tree
      setTimeout(() => {
        const tree = buildMerkleTree(txHashes);
        setMerkleTree(tree);
        setBuildingSteps((prev) => [...prev, 2]);
        setCurrentStep(3);

        // Step 3: Calculate root
        setTimeout(() => {
          setBuildingSteps((prev) => [...prev, 3]);
          setCurrentStep(4);

          // Step 4: Create block header
          setTimeout(() => {
            const newBlock = {
              number: Math.floor(Math.random() * 1000000),
              timestamp: Date.now(),
              previousHash:
                "0x" +
                Array.from({ length: 64 }, () =>
                  Math.floor(Math.random() * 16).toString(16)
                ).join(""),
              merkleRoot: tree.root,
              nonce: Math.floor(Math.random() * 1000000),
              difficulty: 4,
              validator: blockData.validator,
              transactions: Array.from({ length: 4 }, (_, i) => ({
                hash: txHashes[i],
                from:
                  "0x" +
                  Array.from({ length: 40 }, () =>
                    Math.floor(Math.random() * 16).toString(16)
                  ).join(""),
                to:
                  "0x" +
                  Array.from({ length: 40 }, () =>
                    Math.floor(Math.random() * 16).toString(16)
                  ).join(""),
                value: (Math.random() * 5).toFixed(2),
              })),
            };

            setBuildingSteps((prev) => [...prev, 4]);
            setCurrentStep(5);

            // Step 5: Mine block hash
            setTimeout(() => {
              const blockHash = simpleHash({
                number: newBlock.number,
                timestamp: newBlock.timestamp,
                previousHash: newBlock.previousHash,
                merkleRoot: newBlock.merkleRoot,
                nonce: newBlock.nonce,
              });
              newBlock.hash = blockHash;

              setBlock(newBlock);
              setBuildingSteps((prev) => [...prev, 5]);
              setComplete(true);

              if (onComplete) {
                setTimeout(() => onComplete(newBlock), 1000);
              }
            }, 800);
          }, 800);
        }, 800);
      }, 800);
    }, 800);
  };

  const renderMerkleTree = () => {
    if (!merkleTree || !merkleTree.tree) return null;

    return (
      <div className="space-y-4">
        {merkleTree.tree.map((level, levelIdx) => (
          <div key={levelIdx} className="flex justify-center gap-4">
            {level.map((hash, hashIdx) => {
              // Check if this is the real transaction hash (first leaf node)
              const isRealTx =
                isViewingRealData &&
                levelIdx === 0 &&
                hashIdx === 0 &&
                realTransactionData;

              return (
                <motion.div
                  key={hashIdx}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: levelIdx * 0.2 + hashIdx * 0.1 }}
                  className={`p-3 rounded-lg border-2 relative group ${
                    levelIdx === merkleTree.tree.length - 1
                      ? "border-purple-500 bg-purple-900/20"
                      : isRealTx
                      ? "border-green-500 bg-green-900/20 ring-2 ring-green-500/50"
                      : "border-gray-700 bg-gray-800/50"
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  <p
                    className={`text-xs font-mono ${
                      levelIdx === merkleTree.tree.length - 1
                        ? "text-purple-300"
                        : isRealTx
                        ? "text-green-300 font-bold"
                        : "text-gray-400"
                    }`}
                  >
                    {hash.slice(0, 12)}...
                  </p>
                  {levelIdx === merkleTree.tree.length - 1 && (
                    <p className="text-xs text-purple-400 mt-1 font-semibold">
                      Root
                    </p>
                  )}
                  {isRealTx && (
                    <p className="text-xs text-green-400 mt-1 font-semibold">
                      ⭐ Your TX
                    </p>
                  )}

                  {/* Hover Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-xl min-w-[250px]">
                      <p className="text-xs text-gray-400 mb-1">
                        {levelIdx === merkleTree.tree.length - 1
                          ? "Merkle Root"
                          : levelIdx === 0
                          ? isRealTx
                            ? "Real Transaction Hash"
                            : "Transaction Hash"
                          : `Level ${levelIdx} Hash`}
                      </p>
                      <p className="text-xs font-mono text-white break-all">
                        {hash}
                      </p>
                      {isRealTx && (
                        <>
                          <div className="mt-2 pt-2 border-t border-gray-700">
                            <p className="text-xs text-green-400 font-semibold mb-1">
                              Transaction Details:
                            </p>
                            <p className="text-xs text-gray-300">
                              From: {realTransactionData.from.slice(0, 10)}...
                            </p>
                            <p className="text-xs text-gray-300">
                              To: {realTransactionData.to.slice(0, 10)}...
                            </p>
                            <p className="text-xs text-gray-300">
                              Gas:{" "}
                              {realTransactionData.gasUsed?.toLocaleString()}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      {isViewingRealData && realTransactionData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl border-2 border-indigo-500/50 bg-indigo-500/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Box className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-indigo-300">
                🎯 Real Block from Sepolia Blockchain
              </h4>
              <p className="text-xs text-gray-400">
                Block #{realTransactionData.blockNumber} containing your
                selected transaction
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
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-indigo-500/30">
          <Box className="w-10 h-10 text-indigo-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">
          Block Formation
        </h3>
        <p className="text-gray-400">Merkle Tree & Block Header Construction</p>
      </motion.div>

      {/* Build Steps Progress */}
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-lg font-bold text-indigo-400 mb-4">
          Construction Steps
        </h4>

        <div className="space-y-3">
          {steps.map((step, idx) => {
            const isComplete = buildingSteps.includes(step.id);
            const isCurrent = currentStep === step.id;
            const Icon = step.icon;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                  isComplete
                    ? "bg-green-900/20 border-green-500/50"
                    : isCurrent
                    ? "bg-indigo-900/20 border-indigo-500/50"
                    : "bg-gray-800/50 border-gray-700"
                }`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    isComplete
                      ? "bg-green-500/30"
                      : isCurrent
                      ? "bg-indigo-500/30"
                      : "bg-gray-700"
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Icon className="w-5 h-5 text-indigo-400" />
                    </motion.div>
                  ) : (
                    <Icon className="w-5 h-5 text-gray-500" />
                  )}
                </div>

                <div className="flex-grow">
                  <p
                    className={`text-sm font-semibold ${
                      isComplete
                        ? "text-green-400"
                        : isCurrent
                        ? "text-indigo-400"
                        : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>

                {isComplete && (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Merkle Tree Visualization */}
      <AnimatePresence>
        {merkleTree && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl"
          >
            <h4 className="text-lg font-bold text-purple-400 mb-2 flex items-center gap-2">
              <GitBranch className="w-5 h-5" />
              Merkle Tree Structure
              {isViewingRealData && realTransactionData && (
                <span className="text-xs bg-green-500/20 border border-green-500/50 px-2 py-1 rounded-full text-green-400">
                  ⭐ Contains Your Real TX
                </span>
              )}
            </h4>
            {isViewingRealData && realTransactionData && (
              <p className="text-xs text-gray-400 mb-4">
                The green highlighted node at the bottom left is your actual
                transaction. Hover over any node for details.
              </p>
            )}

            {renderMerkleTree()}

            {/* Legend for Real Data Mode */}
            {isViewingRealData && realTransactionData && (
              <div className="mt-4 p-3 bg-gray-900/50 border border-gray-700 rounded-lg">
                <p className="text-xs text-gray-400 font-semibold mb-2">
                  Color Legend:
                </p>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-900/20 border-2 border-green-500 rounded"></div>
                    <span className="text-green-400">
                      Your Real Transaction
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-800/50 border-2 border-gray-700 rounded"></div>
                    <span className="text-gray-400">Other Transactions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple-900/20 border-2 border-purple-500 rounded"></div>
                    <span className="text-purple-400">Merkle Root</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
              <p className="text-xs text-purple-400 mb-2 font-semibold">
                Merkle Root Benefits:
              </p>
              <ul className="text-xs text-gray-300 space-y-1 ml-4">
                <li>• Efficient verification of transaction inclusion</li>
                <li>• Tamper-proof - any change invalidates root</li>
                <li>• O(log n) proof size for tx verification</li>
                <li>• Enables light clients (SPV)</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Block Structure */}
      <AnimatePresence>
        {block && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl"
          >
            <h4 className="text-lg font-bold text-blue-400 mb-4">
              Block Structure
            </h4>

            {/* Block Header */}
            <div className="space-y-3 mb-6">
              <div className="p-4 bg-blue-900/20 border-2 border-blue-500/30 rounded-lg">
                <p className="text-xs text-blue-400 font-bold mb-3">
                  Block Header
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400">Block Number:</span>
                    <p className="text-white font-mono mt-1">{block.number}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Timestamp:</span>
                    <p className="text-white font-mono mt-1">
                      {new Date(block.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400">Nonce:</span>
                    <p className="text-white font-mono mt-1">{block.nonce}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Difficulty:</span>
                    <p className="text-white font-mono mt-1">
                      {block.difficulty}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-900/20 border-2 border-purple-500/30 rounded-lg">
                <p className="text-xs text-purple-400 font-bold mb-2">
                  Merkle Root
                </p>
                <p className="text-xs font-mono text-purple-300 break-all">
                  {block.merkleRoot}
                </p>
              </div>

              <div className="p-4 bg-gray-800/50 border-2 border-gray-700 rounded-lg">
                <p className="text-xs text-gray-400 font-bold mb-2">
                  Previous Block Hash
                </p>
                <p className="text-xs font-mono text-gray-300 break-all">
                  {block.previousHash}
                </p>
              </div>

              <div className="p-4 bg-green-900/20 border-2 border-green-500/30 rounded-lg">
                <p className="text-xs text-green-400 font-bold mb-2">
                  Current Block Hash
                </p>
                <p className="text-xs font-mono text-green-300 break-all">
                  {block.hash}
                </p>
              </div>
            </div>

            {/* Transactions */}
            <div className="p-4 bg-gray-800/50 rounded-lg">
              <p className="text-sm text-gray-400 font-bold mb-3">
                Transactions ({block.transactions.length})
              </p>
              <div className="space-y-2">
                {block.transactions.map((tx, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-3 bg-gray-900/50 rounded-lg"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-gray-400">
                        {tx.hash.slice(0, 16)}...
                      </span>
                      <span className="text-blue-400">{tx.value} ETH</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion */}
      {complete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-dark p-5 rounded-xl border-2 border-green-500/50"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-green-400" />
            <div>
              <h4 className="text-lg font-bold text-green-400">
                Block Formed Successfully
              </h4>
              <p className="text-sm text-gray-400">
                Block #{block?.number} ready for propagation
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Technical Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-dark p-5 rounded-xl"
      >
        <h4 className="text-sm font-bold text-purple-400 mb-3">
          Block Formation Process
        </h4>
        <div className="space-y-2 text-xs text-gray-300">
          <div className="flex items-start gap-2">
            <span className="text-purple-400">1.</span>
            <span>
              Select pending transactions from mempool (highest gas price first)
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">2.</span>
            <span>
              Hash each transaction and build Merkle tree from tx hashes
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">3.</span>
            <span>Calculate Merkle root by hashing pairs recursively</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">4.</span>
            <span>Create block header with metadata and Merkle root</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">5.</span>
            <span>
              Find nonce that produces hash with required leading zeros
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BlockFormation;
