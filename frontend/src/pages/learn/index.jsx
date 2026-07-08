import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Blocks,
  Send,
  FileCode,
  Network,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Sparkles,
  Zap,
  Activity,
  Globe,
} from "lucide-react";
import { useBlockchainData } from "../../hooks/useBlockchainData";

const LearnHome = () => {
  const { latestBlockNumber, gasPrice, isLiveMode, loading } =
    useBlockchainData();

  const modules = [
    {
      id: 1,
      title: "Blockchain Basics",
      description:
        "Understanding blocks, hashing, Merkle trees, and consensus mechanisms with real Ethereum data from Sepolia testnet.",
      icon: Blocks,
      path: "/learn/blockchain-basics",
      color: "purple",
      topics: [
        "Block structure & chain linking",
        "Cryptographic hashing (Keccak-256)",
        "Merkle tree verification",
        "PoW vs PoS comparison",
      ],
    },
    {
      id: 2,
      title: "Transaction Lifecycle",
      description:
        "From wallet creation to block inclusion - the complete journey of an Ethereum transaction with ECDSA signatures.",
      icon: Send,
      path: "/learn/transaction-lifecycle",
      color: "blue",
      topics: [
        "Wallet & ECDSA key generation",
        "Transaction signing (v, r, s)",
        "P2P network broadcasting",
        "Mempool & gas pricing",
        "Block inclusion & finality",
      ],
    },
    {
      id: 3,
      title: "Smart Contracts & EVM",
      description:
        "Deep dive into smart contract execution, EVM architecture, gas optimization, and security patterns used in ContentChain.",
      icon: FileCode,
      path: "/learn/smart-contracts",
      color: "green",
      topics: [
        "EVM stack, memory, storage",
        "Opcodes & bytecode execution",
        "Gas costs & optimization",
        "Security patterns & vulnerabilities",
      ],
    },
    {
      id: 4,
      title: "Network & Consensus",
      description:
        "Explore Ethereum's P2P network architecture, Proof of Stake consensus, validator economics, and finality mechanisms.",
      icon: Network,
      path: "/learn/network-consensus",
      color: "red",
      topics: [
        "P2P network & node types",
        "Gasper consensus (Casper FFG + LMD GHOST)",
        "Validator rewards & slashing",
        "Finality & hard forks",
      ],
    },
    {
      id: 5,
      title: "Interactive Blockchain Lifecycle",
      description:
        "Complete end-to-end blockchain visualization with real cryptography, network simulation, and mining algorithms.",
      icon: Zap,
      path: "/learn/blockchain-lifecycle",
      color: "orange",
      topics: [
        "ECDSA wallet generation & signing",
        "P2P gossip protocol visualization",
        "Mempool validation & prioritization",
        "Proof of Stake mining simulation",
        "Merkle tree & block formation",
        "Live hash rate & mining stats",
      ],
    },
    {
      id: 6,
      title: "🔥 Live Blockchain Data Integration",
      description:
        "Real-time Sepolia testnet data with Etherscan API - see actual blocks, transactions, gas prices, and ContentChain contract stats!",
      icon: GraduationCap,
      path: "/learn/comprehensive-lifecycle",
      color: "pink",
      topics: [
        "Live Sepolia network stats & gas prices",
        "Real block data & gas usage charts",
        "ContentChain contract transaction history",
        "Interactive simulation with real cryptography",
        "Actual Merkle trees from recent blocks",
        "Network visualization with live data",
      ],
    },
    {
      id: 7,
      title: "Interactive Blockchain Simulation",
      description:
        "Hands-on visualization of the complete blockchain lifecycle from transaction creation to block finalization.",
      icon: Sparkles,
      path: "/learn/blockchain-visualization",
      color: "yellow",
      topics: [
        "8-step interactive transaction flow",
        "Real-time blockchain state & Merkle trees",
        "P2P network propagation visualization",
        "Play/Pause/Reset simulation controls",
      ],
    },
    {
      id: 8,
      title: "📊 Blockchain Performance Comparison",
      description:
        "Comprehensive analysis comparing ContentChain with existing blockchain methods across key performance metrics.",
      icon: Activity,
      path: "/learn/blockchain-comparison",
      color: "indigo",
      topics: [
        "Gas cost comparison (ContentChain vs Ethereum)",
        "Execution & confirmation time analysis",
        "Success rate & fault tolerance metrics",
        "TPS vs Reliability performance matrix",
        "Interactive charts with real benchmarks",
        "ContentChain's Polygon advantage",
      ],
    },
    {
      id: 9,
      title: "⛓️ Live Blockchain Chain",
      description:
        "Real-time visualization of actual Sepolia blocks joining together, highlighting ContentChain smart contract transactions.",
      icon: Blocks,
      path: "/learn/live-blockchain-chain",
      color: "violet",
      topics: [
        "Live block data from Sepolia testnet",
        "Visual block-by-block chain formation",
        "ContentChain transaction highlighting",
        "Interactive block details & Etherscan links",
        "Real-time gas prices & chain stats",
        "Transaction activity visualization",
      ],
    },
  ];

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
          className="absolute top-0 left-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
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
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -50, 0],
            y: [0, -100, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="container mx-auto relative z-10 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <motion.div
            className="flex items-center justify-center gap-4 mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <GraduationCap className="w-16 h-16 text-purple-400" />
            <h1 className="text-6xl font-black gradient-text">
              Learn Blockchain
            </h1>
            <Sparkles className="w-16 h-16 text-blue-400" />
          </motion.div>
          <p className="text-2xl text-gray-400 max-w-3xl mx-auto">
            Master blockchain technology with real-world examples from Ethereum
            and ContentChain smart contracts
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-4 justify-center"
          >
            <div className="px-6 py-3 glass-card rounded-2xl border border-purple-500/30">
              <p className="text-sm text-gray-400">Total Modules</p>
              <p className="text-3xl font-bold text-purple-400">7</p>
            </div>

            {isLiveMode && !loading ? (
              <>
                <div className="px-6 py-3 glass-card rounded-2xl border border-green-500/30">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <p className="text-sm text-gray-400">
                      Live Sepolia Network
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-green-400" />
                    <p className="text-xl font-bold text-green-400">ACTIVE</p>
                  </div>
                </div>

                {latestBlockNumber && (
                  <div className="px-6 py-3 glass-card rounded-2xl border border-blue-500/30">
                    <p className="text-sm text-gray-400">Latest Block</p>
                    <div className="flex items-center gap-2">
                      <Blocks className="w-4 h-4 text-blue-400" />
                      <p className="text-2xl font-bold text-blue-400">
                        #{latestBlockNumber}
                      </p>
                    </div>
                  </div>
                )}

                {gasPrice && (
                  <div className="px-6 py-3 glass-card rounded-2xl border border-purple-500/30">
                    <p className="text-sm text-gray-400">Gas Price</p>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-purple-400" />
                      <p className="text-2xl font-bold text-purple-400">
                        {gasPrice.average} Gwei
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="px-6 py-3 glass-card rounded-2xl border border-blue-500/30">
                  <p className="text-sm text-gray-400">Real Data</p>
                  <p className="text-3xl font-bold text-blue-400">100%</p>
                </div>
                <div className="px-6 py-3 glass-card rounded-2xl border border-green-500/30">
                  <p className="text-sm text-gray-400">Network</p>
                  <p className="text-3xl font-bold text-green-400">Sepolia</p>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>

        {/* Module Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {modules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="glass-card p-8 rounded-3xl border-2 border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 relative overflow-hidden group"
            >
              {/* Background Gradient */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br from-${module.color}-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />

              {/* Content */}
              <div className="relative z-10">
                {/* Icon & Title */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className={`w-16 h-16 bg-gradient-to-br from-${module.color}-600 to-${module.color}-400 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-${module.color}-500/50`}
                  >
                    <module.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {module.title}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      Module {module.id} of 4
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-300 mb-6 leading-relaxed">
                  {module.description}
                </p>

                {/* Topics */}
                <div className="mb-6">
                  <p className="text-sm text-gray-500 font-bold mb-3 uppercase tracking-wider">
                    What You'll Learn:
                  </p>
                  <ul className="space-y-2">
                    {module.topics.map((topic, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.15 + i * 0.1 }}
                        className="flex items-start gap-2 text-sm text-gray-400"
                      >
                        <div
                          className={`w-1.5 h-1.5 bg-${module.color}-400 rounded-full mt-1.5 flex-shrink-0`}
                        />
                        <span>{topic}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <Link to={module.path}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-full py-4 px-6 bg-gradient-to-r from-${module.color}-600 to-${module.color}-400 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-${module.color}-500/50 hover:shadow-${module.color}-500/70 transition-shadow`}
                  >
                    <BookOpen className="w-5 h-5" />
                    <span>Start Learning</span>
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-16 text-center glass-card p-8 rounded-3xl border-2 border-purple-500/30"
        >
          <h3 className="text-3xl font-bold mb-4 gradient-text">
            Ready to Build on Blockchain?
          </h3>
          <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
            All educational content uses real data from Ethereum Sepolia testnet
            and actual ContentChain smart contracts. See blockchain technology
            in action!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/marketplace">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-shadow"
              >
                Explore Marketplace
              </motion.button>
            </Link>
            <Link to="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 glass-dark rounded-xl font-bold text-white border-2 border-purple-500/30 hover:border-purple-500/60 transition-colors"
              >
                Creator Dashboard
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Tech Stack Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-gray-500 mb-4">
            Powered by Real Blockchain Technology
          </p>
          <div className="flex flex-wrap gap-6 justify-center items-center">
            {[
              "Ethereum Sepolia",
              "Solidity 0.8.19",
              "ERC-721 NFTs",
              "OpenZeppelin",
              "Proof of Stake",
              "IPFS (Pinata)",
            ].map((tech, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + i * 0.1 }}
                className="px-4 py-2 bg-gray-800/50 rounded-lg text-xs text-gray-400 font-mono"
              >
                {tech}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LearnHome;
