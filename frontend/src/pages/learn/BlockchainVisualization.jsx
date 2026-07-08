import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Send,
  Radio,
  Clock,
  Boxes,
  CheckCircle2,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Network,
  Database,
} from "lucide-react";
import { useAccount, usePublicClient } from "wagmi";
import { formatEther, keccak256, toHex } from "viem";

const BlockchainVisualization = () => {
  const { address } = useAccount();
  const publicClient = usePublicClient();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [blockchain, setBlockchain] = useState([]);
  const [mempool, setMempool] = useState([]);
  const [pendingTx, setPendingTx] = useState(null);
  const [networkNodes, setNetworkNodes] = useState([]);

  // Initialize simulation
  useEffect(() => {
    initializeSimulation();
  }, []);

  const initializeSimulation = () => {
    // Genesis block
    const genesisBlock = {
      number: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      hash: "0x" + Array(64).fill("a").join(""),
      nonce: 0,
      difficulty: 1,
      miner: "0x0000000000000000000000000000000000000000",
    };

    setBlockchain([genesisBlock]);

    // Initialize network nodes
    setNetworkNodes([
      { id: 1, x: 50, y: 30, connected: true },
      { id: 2, x: 150, y: 50, connected: true },
      { id: 3, x: 250, y: 30, connected: true },
      { id: 4, x: 100, y: 120, connected: true },
      { id: 5, x: 200, y: 120, connected: true },
    ]);
  };

  const steps = [
    {
      id: 0,
      title: "Wallet Creation",
      description: "Generate ECDSA keypair using secp256k1 elliptic curve",
      component: "wallet",
    },
    {
      id: 1,
      title: "Transaction Creation",
      description: "Create and sign transaction with private key",
      component: "transaction",
    },
    {
      id: 2,
      title: "Network Broadcasting",
      description: "Propagate transaction via P2P gossip protocol",
      component: "broadcast",
    },
    {
      id: 3,
      title: "Mempool Validation",
      description: "Validate signature, nonce, and balance",
      component: "mempool",
    },
    {
      id: 4,
      title: "Consensus & Mining",
      description: "Select validator and propose block",
      component: "consensus",
    },
    {
      id: 5,
      title: "Block Formation",
      description: "Build Merkle tree and create block header",
      component: "blockformation",
    },
    {
      id: 6,
      title: "Block Validation",
      description: "Verify block header, Merkle root, and signatures",
      component: "validation",
    },
    {
      id: 7,
      title: "Chain Update",
      description: "Add block to chain and update world state",
      component: "chainupdate",
    },
  ];

  // Simulate transaction creation
  const createTransaction = () => {
    const tx = {
      id: Date.now(),
      from: address || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      to: "0x8f3c2e1d4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d",
      value: "0.1 ETH",
      nonce: blockchain.length,
      gasPrice: "50 Gwei",
      gasLimit: 21000,
      data: "0x",
      timestamp: Date.now(),
      status: "pending",
    };

    // Generate transaction hash
    const txString = JSON.stringify(tx);
    const hash = keccak256(toHex(txString));
    tx.hash = hash;

    setPendingTx(tx);
    return tx;
  };

  // Add transaction to mempool
  const addToMempool = (tx) => {
    setMempool((prev) => [...prev, { ...tx, status: "mempool" }]);
  };

  // Mine new block
  const mineBlock = () => {
    if (mempool.length === 0) return;

    const lastBlock = blockchain[blockchain.length - 1];
    const transactions = mempool.slice(0, 3); // Take up to 3 transactions

    // Create Merkle root
    const txHashes = transactions.map((tx) => tx.hash);
    const merkleRoot = calculateMerkleRoot(txHashes);

    const newBlock = {
      number: lastBlock.number + 1,
      timestamp: Date.now(),
      transactions: transactions,
      previousHash: lastBlock.hash,
      merkleRoot: merkleRoot,
      nonce: Math.floor(Math.random() * 1000000),
      difficulty: 2,
      miner: address || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    };

    // Calculate block hash
    const blockString = JSON.stringify({
      number: newBlock.number,
      timestamp: newBlock.timestamp,
      previousHash: newBlock.previousHash,
      merkleRoot: newBlock.merkleRoot,
      nonce: newBlock.nonce,
    });
    newBlock.hash = keccak256(toHex(blockString));

    setBlockchain((prev) => [...prev, newBlock]);
    setMempool((prev) => prev.filter((tx) => !transactions.includes(tx)));
  };

  // Calculate Merkle Root (simplified)
  const calculateMerkleRoot = (hashes) => {
    if (hashes.length === 0)
      return "0x0000000000000000000000000000000000000000000000000000000000000000";
    if (hashes.length === 1) return hashes[0];

    const combined = hashes.join("");
    return keccak256(toHex(combined));
  };

  // Simulation controls
  const playSimulation = () => {
    setIsPlaying(true);
    let step = currentStep;

    const interval = setInterval(() => {
      step++;
      if (step >= steps.length) {
        step = 0;
        clearInterval(interval);
        setIsPlaying(false);
      }
      setCurrentStep(step);

      // Execute actions based on step
      if (step === 1) createTransaction();
      if (step === 2 && pendingTx) addToMempool(pendingTx);
      if (step === 5) mineBlock();
    }, 2000);
  };

  const resetSimulation = () => {
    setCurrentStep(0);
    setIsPlaying(false);
    setPendingTx(null);
    initializeSimulation();
    setMempool([]);
  };

  const renderWalletComponent = () => (
    <div className="space-y-4">
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-lg font-bold text-purple-400 mb-4">
          ECDSA Key Generation
        </h4>

        <div className="space-y-4">
          {/* Private Key */}
          <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
            <p className="text-xs text-red-400 font-bold mb-2">
              🔒 Private Key (256 bits)
            </p>
            <p className="text-xs font-mono text-red-300 break-all">
              0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890
            </p>
            <p className="text-xs text-gray-500 mt-2">
              ⚠️ Never share! Used to sign transactions
            </p>
          </div>

          {/* Public Key */}
          <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <p className="text-xs text-blue-400 font-bold mb-2">
              🔓 Public Key (via secp256k1)
            </p>
            <p className="text-xs font-mono text-blue-300 break-all">
              04{address?.slice(2, 20)}...{address?.slice(-20)}
            </p>
          </div>

          {/* Address */}
          <div className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
            <p className="text-xs text-green-400 font-bold mb-2">
              📍 Address (Keccak-256 last 20 bytes)
            </p>
            <p className="text-xs font-mono text-green-300 break-all">
              {address || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTransactionComponent = () => (
    <div className="space-y-4">
      {pendingTx && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-6 rounded-xl"
        >
          <h4 className="text-lg font-bold text-blue-400 mb-4">
            Transaction Structure
          </h4>

          <div className="space-y-3 text-sm">
            {[
              { label: "From", value: pendingTx.from, mono: true },
              { label: "To", value: pendingTx.to, mono: true },
              { label: "Value", value: pendingTx.value },
              { label: "Nonce", value: pendingTx.nonce },
              { label: "Gas Price", value: pendingTx.gasPrice },
              { label: "Gas Limit", value: pendingTx.gasLimit },
              {
                label: "Transaction Hash",
                value: pendingTx.hash?.slice(0, 20) + "...",
                mono: true,
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex justify-between p-2 bg-gray-800/50 rounded"
              >
                <span className="text-gray-400">{item.label}:</span>
                <span
                  className={`text-white ${
                    item.mono ? "font-mono text-xs" : ""
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-purple-900/20 border border-purple-500/30 rounded-lg">
            <p className="text-xs text-purple-400 font-bold mb-2">
              Digital Signature (ECDSA)
            </p>
            <div className="space-y-1 text-xs font-mono">
              <p className="text-gray-400">v: 0x1c</p>
              <p className="text-gray-400">
                r: 0x{Array(64).fill("a").join("")}
              </p>
              <p className="text-gray-400">
                s: 0x{Array(64).fill("b").join("")}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderBroadcastComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-green-400 mb-4">
        P2P Network Propagation
      </h4>

      <div className="relative h-64 bg-gray-900/50 rounded-lg p-4">
        <svg className="w-full h-full">
          {/* Draw connections between nodes */}
          {networkNodes.map((node, i) =>
            networkNodes
              .slice(i + 1)
              .map((otherNode, j) => (
                <motion.line
                  key={`${i}-${j}`}
                  x1={node.x}
                  y1={node.y}
                  x2={otherNode.x}
                  y2={otherNode.y}
                  stroke="#8b5cf6"
                  strokeWidth="1"
                  opacity="0.3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                />
              ))
          )}

          {/* Draw nodes */}
          {networkNodes.map((node, i) => (
            <motion.g key={node.id}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="12"
                fill="#8b5cf6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
              />
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="20"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2"
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            </motion.g>
          ))}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
          <p className="text-green-400 font-bold">Protocol: devp2p</p>
          <p className="text-gray-400">RLPx encrypted transport</p>
        </div>
        <div className="p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <p className="text-blue-400 font-bold">Propagation: ~2-3 sec</p>
          <p className="text-gray-400">Gossip to 90% of network</p>
        </div>
      </div>
    </div>
  );

  const renderMempoolComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-yellow-400 mb-4">
        Mempool (Transaction Pool)
      </h4>

      <div className="space-y-2 mb-4">
        {mempool.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No transactions in mempool
          </div>
        ) : (
          mempool.map((tx, i) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-mono text-yellow-300">
                    {tx.hash?.slice(0, 12)}...
                  </span>
                </div>
                <span className="text-xs text-gray-400">{tx.value}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        {[
          { label: "Pending", value: mempool.length, color: "yellow" },
          { label: "Gas Price", value: "50 Gwei", color: "blue" },
          { label: "Priority", value: "Medium", color: "green" },
        ].map((stat, i) => (
          <div
            key={i}
            className={`p-2 bg-${stat.color}-900/20 border border-${stat.color}-500/30 rounded text-center`}
          >
            <p className={`text-${stat.color}-400 font-bold`}>{stat.value}</p>
            <p className="text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConsensusComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-purple-400 mb-4">
        Proof of Stake Consensus
      </h4>

      <div className="space-y-4">
        <div className="p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
          <p className="text-sm font-bold text-purple-400 mb-2">
            Validator Selection
          </p>
          <p className="text-xs text-gray-400 mb-3">
            Pseudo-random selection weighted by stake amount via RANDAO
          </p>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-purple-300 font-mono">
                {address?.slice(0, 10)}...{address?.slice(-8)}
              </p>
              <p className="text-xs text-gray-500">32 ETH staked</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <p className="text-xs text-blue-400 font-bold mb-1">Slot Time</p>
            <p className="text-xl font-bold text-white">12 sec</p>
          </div>
          <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
            <p className="text-xs text-green-400 font-bold mb-1">
              Block Reward
            </p>
            <p className="text-xl font-bold text-white">~0.02 ETH</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBlockFormationComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-pink-400 mb-4">
        Block Formation & Merkle Tree
      </h4>

      {blockchain.length > 0 && (
        <div className="space-y-4">
          {/* Merkle Tree Visualization */}
          <div className="p-4 bg-gray-900/50 rounded-lg">
            <p className="text-xs text-gray-400 mb-3 text-center">
              Merkle Tree Structure
            </p>
            <div className="flex flex-col items-center space-y-3">
              {/* Root */}
              <div className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg text-xs font-mono">
                Root:{" "}
                {blockchain[blockchain.length - 1].merkleRoot?.slice(0, 12) ||
                  "0x0000"}
                ...
              </div>

              {/* Level 1 */}
              <div className="flex gap-4">
                <div className="px-3 py-1 bg-blue-600/80 rounded text-xs font-mono">
                  Hash 0-1
                </div>
                <div className="px-3 py-1 bg-blue-600/80 rounded text-xs font-mono">
                  Hash 2-3
                </div>
              </div>

              {/* Level 2 - Transactions */}
              <div className="flex gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="px-2 py-1 bg-green-600/80 rounded text-xs"
                  >
                    Tx {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Block Header */}
          <div className="p-4 bg-pink-900/20 border border-pink-500/30 rounded-lg">
            <p className="text-xs text-pink-400 font-bold mb-3">Block Header</p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Number:</span>
                <span className="text-white font-bold">
                  {blockchain[blockchain.length - 1].number}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Timestamp:</span>
                <span className="text-white">
                  {new Date(
                    blockchain[blockchain.length - 1].timestamp
                  ).toLocaleTimeString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Previous Hash:</span>
                <span className="text-white font-mono text-xs">
                  {blockchain[blockchain.length - 1].previousHash?.slice(0, 12)}
                  ...
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Nonce:</span>
                <span className="text-white">
                  {blockchain[blockchain.length - 1].nonce}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderValidationComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-green-400 mb-4">
        Block Validation Checks
      </h4>

      <div className="space-y-3">
        {[
          {
            check: "Block Header Format",
            status: "valid",
            desc: "All fields present",
          },
          {
            check: "Previous Hash Match",
            status: "valid",
            desc: "Links to parent block",
          },
          {
            check: "Merkle Root Verified",
            status: "valid",
            desc: "Matches transaction hashes",
          },
          {
            check: "Timestamp Valid",
            status: "valid",
            desc: "Within acceptable range",
          },
          {
            check: "Difficulty Target",
            status: "valid",
            desc: "Meets network difficulty",
          },
          {
            check: "Transaction Signatures",
            status: "valid",
            desc: "All ECDSA signatures valid",
          },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3 p-3 bg-green-900/20 border border-green-500/30 rounded-lg"
          >
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-green-300">{item.check}</p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderChainUpdateComponent = () => (
    <div className="glass-dark p-6 rounded-xl">
      <h4 className="text-lg font-bold text-blue-400 mb-4">Blockchain State</h4>

      <div className="space-y-3">
        {blockchain
          .slice()
          .reverse()
          .map((block, i) => (
            <motion.div
              key={block.number}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-4 rounded-lg border-2 ${
                i === 0
                  ? "bg-gradient-to-r from-blue-900/50 to-purple-900/50 border-blue-500/50"
                  : "bg-gray-800/50 border-gray-700/50"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Boxes
                    className={`w-5 h-5 ${
                      i === 0 ? "text-blue-400" : "text-gray-400"
                    }`}
                  />
                  <span className="font-bold text-white">
                    Block #{block.number}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {block.transactions.length} txs
                </span>
              </div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Hash:</span>
                  <span className="text-gray-300 font-mono">
                    {block.hash?.slice(0, 12)}...
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Miner:</span>
                  <span className="text-gray-300 font-mono">
                    {block.miner?.slice(0, 8)}...{block.miner?.slice(-6)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
      </div>

      <div className="mt-4 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
        <p className="text-xs text-blue-400">
          ⛓️ <strong>Chain Length:</strong> {blockchain.length} blocks
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Total transactions processed:{" "}
          {blockchain.reduce((sum, b) => sum + b.transactions.length, 0)}
        </p>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.4, 1],
            x: [0, 100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="container mx-auto relative z-10 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <Zap className="w-12 h-12 text-yellow-400" />
            <h1 className="text-5xl font-black gradient-text">
              Blockchain Lifecycle Simulation
            </h1>
          </div>
          <p className="text-xl text-gray-400">
            Interactive visualization of complete transaction-to-block flow
          </p>
        </motion.div>

        {/* Controls */}
        <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30 mb-8">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isPlaying ? () => setIsPlaying(false) : playSimulation}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-bold flex items-center gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Play Simulation
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetSimulation}
                className="px-6 py-3 glass-dark rounded-xl font-bold flex items-center gap-2 border-2 border-purple-500/30"
              >
                <RotateCcw className="w-5 h-5" />
                Reset
              </motion.button>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-400">Current Step</p>
                <p className="text-2xl font-bold text-purple-400">
                  {currentStep + 1} / {steps.length}
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6 relative h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-600 to-blue-600"
              initial={{ width: "0%" }}
              animate={{
                width: `${((currentStep + 1) / steps.length) * 100}%`,
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Timeline */}
        <div className="mb-8 overflow-x-auto pb-4">
          <div className="flex gap-2 min-w-max">
            {steps.map((step, index) => (
              <motion.button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={`flex-shrink-0 px-4 py-3 rounded-xl font-bold transition-all ${
                  currentStep === index
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white scale-105"
                    : currentStep > index
                    ? "bg-green-900/30 text-green-400 border border-green-500/30"
                    : "glass-dark text-gray-400 border border-gray-700"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs">{index + 1}</span>
                  {currentStep > index && <CheckCircle2 className="w-4 h-4" />}
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Current Step Display */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Step Info */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 rounded-2xl border-2 border-purple-500/30"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
                {currentStep + 1}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {steps[currentStep].title}
                </h3>
                <p className="text-gray-400">
                  {steps[currentStep].description}
                </p>
              </div>
            </div>

            {/* Component Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={steps[currentStep].component}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {steps[currentStep].component === "wallet" &&
                  renderWalletComponent()}
                {steps[currentStep].component === "transaction" &&
                  renderTransactionComponent()}
                {steps[currentStep].component === "broadcast" &&
                  renderBroadcastComponent()}
                {steps[currentStep].component === "mempool" &&
                  renderMempoolComponent()}
                {steps[currentStep].component === "consensus" &&
                  renderConsensusComponent()}
                {steps[currentStep].component === "blockformation" &&
                  renderBlockFormationComponent()}
                {steps[currentStep].component === "validation" &&
                  renderValidationComponent()}
                {steps[currentStep].component === "chainupdate" &&
                  renderChainUpdateComponent()}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Live Stats */}
          <div className="space-y-4">
            {/* Blockchain Stats */}
            <div className="glass-card p-6 rounded-2xl border-2 border-blue-500/30">
              <h4 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2">
                <Database className="w-5 h-5" />
                Blockchain Stats
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg text-center">
                  <p className="text-3xl font-bold text-blue-400">
                    {blockchain.length}
                  </p>
                  <p className="text-xs text-gray-400">Total Blocks</p>
                </div>
                <div className="p-3 bg-purple-900/20 border border-purple-500/30 rounded-lg text-center">
                  <p className="text-3xl font-bold text-purple-400">
                    {mempool.length}
                  </p>
                  <p className="text-xs text-gray-400">Pending Txs</p>
                </div>
                <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg text-center">
                  <p className="text-3xl font-bold text-green-400">
                    {blockchain.reduce(
                      (sum, b) => sum + b.transactions.length,
                      0
                    )}
                  </p>
                  <p className="text-xs text-gray-400">Total Txs</p>
                </div>
                <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg text-center">
                  <p className="text-3xl font-bold text-yellow-400">
                    {networkNodes.length}
                  </p>
                  <p className="text-xs text-gray-400">Network Nodes</p>
                </div>
              </div>
            </div>

            {/* Latest Block */}
            {blockchain.length > 0 && (
              <div className="glass-card p-6 rounded-2xl border-2 border-green-500/30">
                <h4 className="text-lg font-bold text-green-400 mb-4 flex items-center gap-2">
                  <Boxes className="w-5 h-5" />
                  Latest Block
                </h4>
                <div className="space-y-2 text-sm">
                  {[
                    {
                      label: "Number",
                      value: blockchain[blockchain.length - 1].number,
                    },
                    {
                      label: "Hash",
                      value:
                        blockchain[blockchain.length - 1].hash?.slice(0, 16) +
                        "...",
                      mono: true,
                    },
                    {
                      label: "Timestamp",
                      value: new Date(
                        blockchain[blockchain.length - 1].timestamp
                      ).toLocaleTimeString(),
                    },
                    {
                      label: "Transactions",
                      value:
                        blockchain[blockchain.length - 1].transactions.length,
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="flex justify-between p-2 bg-gray-800/50 rounded"
                    >
                      <span className="text-gray-400">{item.label}:</span>
                      <span
                        className={`text-white ${
                          item.mono ? "font-mono text-xs" : ""
                        }`}
                      >
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-6 py-3 glass-dark rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous Step
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (currentStep === 1) createTransaction();
              if (currentStep === 2 && pendingTx) addToMempool(pendingTx);
              if (currentStep === 5) mineBlock();
              setCurrentStep(Math.min(steps.length - 1, currentStep + 1));
            }}
            disabled={currentStep === steps.length - 1}
            className="px-6 py-3 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Next Step
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default BlockchainVisualization;
