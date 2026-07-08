import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Zap,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  TrendingUp,
  Database,
  Globe,
  RefreshCw,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import WalletCreation from "../../components/blockchain/WalletCreation";
import TransactionCreation from "../../components/blockchain/TransactionCreation";
import NetworkBroadcasting from "../../components/blockchain/NetworkBroadcasting";
import MempoolHandling from "../../components/blockchain/MempoolHandling";
import ConsensusMechanism from "../../components/blockchain/ConsensusMechanism";
import BlockFormation from "../../components/blockchain/BlockFormation";
import { CONTRACTS } from "../../utils/etherscan";
import { useFormattedBlockchainData } from "../../hooks/useBlockchainData";

const ComprehensiveBlockchainLifecycle = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [wallet, setWallet] = useState(null);
  const [transaction, setTransaction] = useState(null);
  const [blockData, setBlockData] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedRealTx, setSelectedRealTx] = useState(null); // Track clicked real transaction
  const [txBlockDetails, setTxBlockDetails] = useState(null); // Block containing the transaction

  // Use shared blockchain data from context
  const {
    realBlocks,
    gasPrice,
    chainStats,
    recentTxs,
    latestBlockNumber,
    loading,
    isLiveMode,
    lastUpdate,
    refresh,
    blockGasData,
    networkStats,
  } = useFormattedBlockchainData();

  // Debug: Log recentTxs to see what we have
  useEffect(() => {
    console.log("📊 ComprehensiveBlockchainLifecycle - recentTxs:", recentTxs);
    console.log("📊 Loading:", loading);
    console.log("📊 recentTxs.length:", recentTxs.length);
  }, [recentTxs, loading]);

  const steps = [
    {
      id: 0,
      title: "Wallet Creation",
      subtitle: "ECDSA Keypair Generation",
      component: WalletCreation,
      color: "from-purple-500 to-pink-500",
      icon: "🔐",
    },
    {
      id: 1,
      title: "Transaction Creation",
      subtitle: "Digital Signature & Signing",
      component: TransactionCreation,
      color: "from-blue-500 to-cyan-500",
      icon: "📝",
    },
    {
      id: 2,
      title: "Network Broadcasting",
      subtitle: "P2P Gossip Protocol",
      component: NetworkBroadcasting,
      color: "from-green-500 to-emerald-500",
      icon: "📡",
    },
    {
      id: 3,
      title: "Mempool Handling",
      subtitle: "Validation & Prioritization",
      component: MempoolHandling,
      color: "from-yellow-500 to-orange-500",
      icon: "🗄️",
    },
    {
      id: 4,
      title: "Consensus Mechanism",
      subtitle: "Proof of Stake Mining",
      component: ConsensusMechanism,
      color: "from-orange-500 to-red-500",
      icon: "⚡",
    },
    {
      id: 5,
      title: "Block Formation",
      subtitle: "Merkle Tree & Block Header",
      component: BlockFormation,
      color: "from-indigo-500 to-purple-500",
      icon: "📦",
    },
  ];

  const handleStepComplete = (data) => {
    if (currentStep === 0) setWallet(data);
    if (currentStep === 1) setTransaction(data);
    if (currentStep === 4) setBlockData(data);

    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }
  };

  // Handle clicking on a real transaction
  const handleSelectTransaction = async (tx) => {
    setSelectedRealTx(tx);
    setCurrentStep(0); // Start from beginning to show full lifecycle

    // Find the block containing this transaction
    const blockWithTx = realBlocks.find(
      (block) => block.number === parseInt(tx.blockNumber)
    );

    if (blockWithTx) {
      setTxBlockDetails(blockWithTx);
    }

    // Populate wallet data from transaction
    setWallet({
      address: tx.from,
      publicKey: tx.from, // We don't have the actual public key, but show address
    });

    // Populate transaction data
    setTransaction({
      hash: tx.hash,
      from: tx.from,
      to: tx.to,
      value: tx.value,
      gasPrice: tx.gasPrice,
      gasUsed: tx.gasUsed,
      nonce: tx.nonce,
      functionName: tx.functionName || "Contract Interaction",
      timestamp: tx.timestamp,
      blockNumber: tx.blockNumber,
    });

    // Mark all steps as "viewed with real data"
    setCompletedSteps([0, 1, 2, 3, 4, 5]);
  };

  const resetSimulation = () => {
    setCurrentStep(0);
    setWallet(null);
    setTransaction(null);
    setBlockData(null);
    setCompletedSteps([]);
    setIsPlaying(false);
    setSelectedRealTx(null);
    setTxBlockDetails(null);
  };

  const autoPlay = () => {
    setIsPlaying(true);
    let step = currentStep;

    const playInterval = setInterval(() => {
      step++;
      if (step >= steps.length) {
        clearInterval(playInterval);
        setIsPlaying(false);
        return;
      }
      setCurrentStep(step);
    }, 8000);
  };

  const CurrentComponent = steps[currentStep].component;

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
          className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -50, 0],
            y: [0, -100, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <motion.div
            className="inline-block mb-4"
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center border-2 border-purple-500/30">
                <Zap className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          </motion.div>

          <h1 className="text-5xl md:text-6xl font-black mb-4">
            <span className="gradient-text">Complete Blockchain Lifecycle</span>
          </h1>

          <div className="max-w-4xl mx-auto mb-6">
            <p className="text-xl text-gray-300 mb-4">
              Interactive end-to-end visualization with real Sepolia testnet
              data
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-purple-400 border border-purple-500/30">
                🔐 ECDSA Keypair Generation
              </div>
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-blue-400 border border-blue-500/30">
                📝 Digital Signatures
              </div>
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-green-400 border border-green-500/30">
                📡 P2P Broadcasting
              </div>
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-yellow-400 border border-yellow-500/30">
                🗄️ Mempool Validation
              </div>
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-orange-400 border border-orange-500/30">
                ⚡ PoS Consensus
              </div>
              <div className="glass-dark px-3 py-1.5 rounded-full text-xs font-semibold text-red-400 border border-red-500/30">
                🔗 Block Formation
              </div>
            </div>
          </div>

          {/* Live Network Stats */}
          {!loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center justify-center gap-4 text-sm"
            >
              {isLiveMode ? (
                <>
                  <div className="flex items-center gap-2 glass-dark px-4 py-2.5 rounded-xl border border-green-500/30">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <Globe className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 font-medium">
                      Live Sepolia Network
                    </span>
                  </div>
                  {gasPrice && (
                    <div className="glass-dark px-4 py-2.5 rounded-xl border border-purple-500/30">
                      <Zap className="w-4 h-4 text-purple-400 inline mr-2" />
                      <span className="text-gray-400">Gas: </span>
                      <span className="text-purple-400 font-bold">
                        {gasPrice.average} Gwei
                      </span>
                      <span className="text-gray-500 text-xs ml-2">
                        (L: {gasPrice.low} / H: {gasPrice.high})
                      </span>
                    </div>
                  )}
                  {latestBlockNumber && (
                    <div className="glass-dark px-4 py-2.5 rounded-xl border border-blue-500/30">
                      <Database className="w-4 h-4 text-blue-400 inline mr-2" />
                      <span className="text-gray-400">Latest Block: </span>
                      <span className="text-blue-400 font-bold">
                        #{latestBlockNumber}
                      </span>
                    </div>
                  )}
                  {chainStats && chainStats.totalTransactions > 0 && (
                    <div className="glass-dark px-4 py-2.5 rounded-xl border border-pink-500/30">
                      <TrendingUp className="w-4 h-4 text-pink-400 inline mr-2" />
                      <span className="text-gray-400">Total TXs: </span>
                      <span className="text-pink-400 font-bold">
                        {chainStats.totalTransactions}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="glass-dark px-4 py-2.5 rounded-xl border border-yellow-500/30">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                    <span className="text-yellow-400 font-medium">
                      ⚡ Running in Simulation Mode
                    </span>
                    <span className="text-gray-400 text-xs">
                      (Live data unavailable)
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Real Network Data Dashboard */}
        {!loading && realBlocks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
          >
            {/* Block Gas Usage Chart */}
            <div className="lg:col-span-2 glass-dark p-6 rounded-2xl">
              <h3 className="text-lg font-bold text-purple-400 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Block Gas Usage (Last 20 Blocks)
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={blockGasData.reverse()}>
                  <defs>
                    <linearGradient
                      id="gasGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="number"
                    stroke="#6b7280"
                    fontSize={10}
                    tickFormatter={(val) => `#${val}`}
                  />
                  <YAxis stroke="#6b7280" fontSize={10} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      borderRadius: "0.5rem",
                    }}
                    formatter={(value, name) => [
                      name === "gasUsed" ? `${value}%` : value,
                      name === "gasUsed" ? "Gas Used" : "Transactions",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="gasUsed"
                    stroke="#a855f7"
                    fillOpacity={1}
                    fill="url(#gasGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* ContentChain Stats */}
            <div className="glass-dark p-6 rounded-2xl">
              <h3 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2">
                <Database className="w-5 h-5" />
                ContentChain Stats
              </h3>
              {chainStats && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-400">Total Transactions</p>
                    <p className="text-3xl font-bold gradient-text">
                      {chainStats.totalTransactions}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Total Value</p>
                    <p className="text-2xl font-bold text-green-400">
                      {chainStats.totalValue.toFixed(4)} ETH
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Active Contracts</p>
                    <p className="text-2xl font-bold text-purple-400">
                      {chainStats.contracts}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-dark p-6 rounded-2xl mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">
              Simulation Progress
            </h3>
            <span className="text-sm text-gray-400">
              Step {currentStep + 1} of {steps.length}
            </span>
          </div>

          {/* Step Indicators */}
          <div className="flex items-center gap-2 mb-4">
            {steps.map((step, idx) => (
              <React.Fragment key={step.id}>
                <motion.button
                  onClick={() => setCurrentStep(idx)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative flex-1 h-3 rounded-full overflow-hidden transition-all ${
                    completedSteps.includes(idx)
                      ? `bg-gradient-to-r ${step.color}`
                      : idx === currentStep
                      ? "bg-gray-600"
                      : "bg-gray-800"
                  }`}
                >
                  {idx === currentStep && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      animate={{
                        x: ["-100%", "100%"],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}

                  {completedSteps.includes(idx) && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </motion.button>

                {idx < steps.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-gray-600 flex-shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step Labels */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {steps.map((step, idx) => (
              <button
                key={step.id}
                onClick={() => setCurrentStep(idx)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  idx === currentStep
                    ? `bg-gradient-to-r ${step.color} text-white shadow-lg`
                    : completedSteps.includes(idx)
                    ? "bg-green-900/30 text-green-400 border border-green-500/30"
                    : "bg-gray-800 text-gray-400"
                }`}
              >
                <span className="mr-1">{step.icon}</span>
                {step.title}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Control Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 mb-8 flex-wrap"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-6 py-3 glass-dark rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={isPlaying ? () => setIsPlaying(false) : autoPlay}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-purple-500/50"
          >
            {isPlaying ? (
              <>
                <Pause className="w-5 h-5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Auto Play
              </>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={resetSimulation}
            className="px-6 py-3 glass-dark rounded-xl font-bold flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
            }
            disabled={currentStep === steps.length - 1}
            className="px-6 py-3 glass-dark rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Next
            <ChevronRight className="w-5 h-5" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={refresh}
            disabled={loading}
            className="px-6 py-3 glass-dark rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Refreshing..." : "Refresh Data"}
          </motion.button>
        </motion.div>

        {/* Main Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="glass-dark p-8 rounded-2xl"
          >
            {/* Real Transaction Data Banner */}
            {selectedRealTx && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/50 rounded-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                      <Database className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-purple-300">
                        Viewing Real Transaction Lifecycle
                      </h4>
                      <p className="text-xs text-gray-400 font-mono">
                        {selectedRealTx.hash.slice(0, 30)}...
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-center">
                      <p className="text-gray-500">Block</p>
                      <p className="text-blue-400 font-bold">
                        #{selectedRealTx.blockNumber}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Gas Used</p>
                      <p className="text-green-400 font-bold">
                        {selectedRealTx.gasUsed.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <CurrentComponent
              wallet={wallet}
              transaction={transaction}
              blockData={txBlockDetails || blockData}
              onComplete={handleStepComplete}
              isActive={true}
              realTransactionData={selectedRealTx} // Pass real tx data
              isViewingRealData={!!selectedRealTx} // Flag to show real data mode
            />
          </motion.div>
        </AnimatePresence>

        {/* Recent Transactions from ContentMarketplace */}
        {!loading && recentTxs && recentTxs.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 glass-dark p-6 rounded-2xl"
          >
            <h3 className="text-lg font-bold gradient-text mb-4 flex items-center gap-2">
              <ExternalLink className="w-5 h-5" />
              Recent ContentMarketplace Transactions
              <span className="text-sm text-gray-500 font-normal ml-2">
                (Click to view transaction lifecycle)
              </span>
            </h3>
            <div className="space-y-2">
              {recentTxs.map((tx, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer group ${
                    selectedRealTx?.hash === tx.hash
                      ? "bg-purple-500/20 border-2 border-purple-500"
                      : "bg-gray-800/50 hover:bg-gray-700/50 border-2 border-transparent"
                  }`}
                  onClick={() => handleSelectTransaction(tx)}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="flex flex-col">
                      <span className="text-xs font-mono text-gray-400">
                        {tx.hash.slice(0, 20)}...{tx.hash.slice(-6)}
                      </span>
                      {selectedRealTx?.hash === tx.hash && (
                        <span className="text-xs text-purple-400 font-bold mt-1">
                          ✓ Selected - Viewing Lifecycle
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-gray-400">{tx.functionName}</span>
                    <span className="text-blue-400">
                      {tx.value.toFixed(4)} ETH
                    </span>
                    <span className="text-gray-500">
                      Block #{tx.blockNumber}
                    </span>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-gray-600 hover:text-purple-400 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>

            {selectedRealTx && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg"
              >
                <h4 className="text-sm font-bold text-purple-400 mb-2">
                  Real Transaction Data Loaded
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-500">From:</span>
                    <p className="text-gray-300 font-mono">
                      {selectedRealTx.from.slice(0, 12)}...
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">To:</span>
                    <p className="text-gray-300 font-mono">
                      {selectedRealTx.to.slice(0, 12)}...
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Gas Used:</span>
                    <p className="text-blue-400 font-bold">
                      {selectedRealTx.gasUsed.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Timestamp:</span>
                    <p className="text-gray-300">
                      {new Date(selectedRealTx.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={resetSimulation}
                  className="mt-3 text-xs text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear Selection & Reset
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : !loading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 glass-dark p-6 rounded-2xl border-2 border-yellow-500/30"
          >
            <h3 className="text-lg font-bold text-yellow-400 mb-4 flex items-center gap-2">
              <ExternalLink className="w-5 h-5" />
              No Transactions Available
            </h3>
            <p className="text-gray-400">
              No ContentMarketplace transactions found. This could mean:
            </p>
            <ul className="list-disc list-inside text-gray-400 mt-2 space-y-1">
              <li>The ContentMarketplace contract has no transactions yet</li>
              <li>API is having issues fetching transaction data</li>
              <li>CORS restrictions are blocking the data</li>
            </ul>
            <p className="text-gray-500 text-sm mt-4">
              Debug info: recentTxs = {JSON.stringify(recentTxs)} (length:{" "}
              {recentTxs?.length || 0})
            </p>
          </motion.div>
        ) : null}

        {/* Info Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 glass-dark p-6 rounded-2xl"
        >
          <h3 className="text-lg font-bold gradient-text mb-3">
            {steps[currentStep].title}
          </h3>
          <p className="text-gray-400 mb-4">{steps[currentStep].subtitle}</p>

          {selectedRealTx && (
            <div className="mb-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
              <p className="text-sm text-purple-300 mb-2 font-bold">
                📊 Showing Real Transaction Journey
              </p>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-gray-500">Transaction Hash</span>
                  <p className="text-gray-300 font-mono">
                    {selectedRealTx.hash.slice(0, 10)}...
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Block Height</span>
                  <p className="text-blue-400 font-bold">
                    #{selectedRealTx.blockNumber}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Function Called</span>
                  <p className="text-green-400 font-bold">
                    {selectedRealTx.functionName}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 text-sm flex-wrap">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-gray-400">
                {selectedRealTx ? "Real Data" : "Live Visualization"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-gray-400">
                {selectedRealTx
                  ? "Actual Blockchain Transaction"
                  : "Real Cryptography"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400" />
              <span className="text-gray-400">Sepolia Testnet Data</span>
            </div>
            {selectedRealTx && (
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-400" />
                <span className="text-purple-400 font-bold">
                  Viewing Transaction #{selectedRealTx.blockNumber}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ComprehensiveBlockchainLifecycle;
