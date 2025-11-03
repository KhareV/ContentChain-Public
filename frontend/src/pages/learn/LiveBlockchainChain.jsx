import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Blocks,
  Link as LinkIcon,
  Zap,
  Database,
  Clock,
  Hash,
  Activity,
  Shield,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Award,
  UserCheck,
  Star,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { ethers } from "ethers";

const LiveBlockchainChain = () => {
  const [realBlocks, setRealBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [displayBlocks, setDisplayBlocks] = useState([]);
  const [animatingBlocks, setAnimatingBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chainStats, setChainStats] = useState({
    totalTransactions: 0,
    activeContracts: 5,
    totalBlocks: 0,
    latestBlockNumber: 0,
  });
  const [gasPrice, setGasPrice] = useState({ standard: 0 });
  const [isLiveMode, setIsLiveMode] = useState(false); // Changed to false by default
  const containerRef = useRef(null);
  const [fetchProgress, setFetchProgress] = useState("");
  const [hasInitialData, setHasInitialData] = useState(false);

  // ContentChain Smart Contract Addresses (Sepolia)
  const CONTRACTS = {
    ContentNFT: "0x885998D966bA46304EfbE4F2946126A1C4E87953",
    LicenseManager: "0x1C4FE9096Dc0aE04d22f5a7d041A64182FD463D6",
    ContentVerification: "0xff508f5D4F8248dCbDb78bB87120cc3C0544AfA4",
    UserProfile: "0xdd85786AbD93ea475579310340791F6aa0657fA5",
    ReviewSystem: "0x3DBAD5df59D97d70b0f760A1e4DddaEE78aFDDdD",
  };

  const CONTRACT_NAMES = {
    [CONTRACTS.ContentNFT.toLowerCase()]: "Content NFT",
    [CONTRACTS.LicenseManager.toLowerCase()]: "License Manager",
    [CONTRACTS.ContentVerification.toLowerCase()]: "Content Verification",
    [CONTRACTS.UserProfile.toLowerCase()]: "User Profile",
    [CONTRACTS.ReviewSystem.toLowerCase()]: "Review System",
  };

  const CONTRACT_ICONS = {
    [CONTRACTS.ContentNFT.toLowerCase()]: FileText,
    [CONTRACTS.LicenseManager.toLowerCase()]: Award,
    [CONTRACTS.ContentVerification.toLowerCase()]: Shield,
    [CONTRACTS.UserProfile.toLowerCase()]: UserCheck,
    [CONTRACTS.ReviewSystem.toLowerCase()]: Star,
  };

  const CONTRACT_COLORS = {
    [CONTRACTS.ContentNFT.toLowerCase()]:
      "from-purple-500 via-purple-600 to-purple-700",
    [CONTRACTS.LicenseManager.toLowerCase()]:
      "from-blue-500 via-blue-600 to-blue-700",
    [CONTRACTS.ContentVerification.toLowerCase()]:
      "from-emerald-500 via-emerald-600 to-emerald-700",
    [CONTRACTS.UserProfile.toLowerCase()]:
      "from-pink-500 via-pink-600 to-pink-700",
    [CONTRACTS.ReviewSystem.toLowerCase()]:
      "from-amber-500 via-amber-600 to-amber-700",
  };

  // Initialize Alchemy provider
  const ALCHEMY_API_KEY = import.meta.env.VITE_ALCHEMY_API_KEY;
  const provider = new ethers.providers.JsonRpcProvider(
    `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`
  );

  // Fetch blockchain data - ONLY called manually or when live mode is ON
  const fetchBlockchainData = async () => {
    try {
      setLoading(true);
      setError(null);
      setFetchProgress("Connecting to Sepolia...");

      console.log("🔗 Fetching Sepolia blockchain data via Alchemy...");

      const currentBlockNumber = await provider.getBlockNumber();
      console.log(`📊 Current block number: ${currentBlockNumber}`);
      setFetchProgress(`Latest block: ${currentBlockNumber}`);

      const feeData = await provider.getFeeData();
      const gasPriceGwei = feeData.gasPrice
        ? Number(ethers.utils.formatUnits(feeData.gasPrice, "gwei")).toFixed(2)
        : "0";
      setGasPrice({ standard: gasPriceGwei });

      setFetchProgress("Searching for ContentChain transactions...");

      const fromBlock = Math.max(0, currentBlockNumber - 5000);

      console.log(
        `🔍 Searching blocks ${fromBlock} to ${currentBlockNumber} for ContentChain TXs...`
      );

      const allLogs = [];
      for (const [contractName, contractAddress] of Object.entries(CONTRACTS)) {
        try {
          const logs = await provider.getLogs({
            fromBlock: fromBlock,
            toBlock: "latest",
            address: contractAddress,
          });
          console.log(`  ✅ ${contractName}: ${logs.length} events`);
          allLogs.push(...logs);
        } catch (err) {
          console.warn(
            `  ⚠️ Failed to get logs for ${contractName}:`,
            err.message
          );
        }
      }

      console.log(
        `✅ Total: ${allLogs.length} events across all ContentChain contracts`
      );
      setFetchProgress(`Found ${allLogs.length} ContentChain events`);

      const ccBlockNumbers = [
        ...new Set(allLogs.map((log) => log.blockNumber)),
      ];
      console.log(
        `📦 ContentChain transactions in ${ccBlockNumbers.length} unique blocks`
      );

      const recentBlockNumbers = Array.from(
        { length: 10 },
        (_, i) => currentBlockNumber - i
      );

      const blockNumbersToFetch = [
        ...new Set([...ccBlockNumbers.slice(-15), ...recentBlockNumbers]),
      ]
        .sort((a, b) => a - b) // Sort ascending for sequential animation
        .slice(0, 20);

      setFetchProgress(`Loading ${blockNumbersToFetch.length} blocks...`);
      console.log(`📥 Fetching ${blockNumbersToFetch.length} blocks...`);

      const blockPromises = blockNumbersToFetch.map((blockNum) =>
        provider.getBlock(blockNum, false).catch((err) => {
          console.warn(`Failed to fetch block ${blockNum}:`, err);
          return null;
        })
      );

      const blocks = await Promise.all(blockPromises);
      const validBlocks = blocks.filter((block) => block !== null);

      console.log(`✅ Fetched ${validBlocks.length} blocks`);
      setFetchProgress("Processing blocks...");

      const processedBlocks = [];
      let totalContentChainTxs = 0;

      for (const block of validBlocks) {
        const transactions = block.transactions || [];

        const blockLogs = allLogs.filter(
          (log) => log.blockNumber === block.number
        );

        const ccTxHashes = new Set(blockLogs.map((log) => log.transactionHash));

        const contentChainTxs = [];

        for (const txHash of ccTxHashes) {
          try {
            const tx = await provider.getTransaction(txHash);
            if (tx && tx.to) {
              const toAddress = tx.to.toLowerCase();
              contentChainTxs.push({
                hash: tx.hash,
                from: tx.from,
                to: tx.to,
                value: tx.value,
                gasLimit: tx.gasLimit,
                gasPrice: tx.gasPrice,
                nonce: tx.nonce,
                contractName: CONTRACT_NAMES[toAddress],
              });
              totalContentChainTxs++;
            }
          } catch (err) {
            console.warn(`Failed to fetch tx ${txHash}:`, err);
          }
        }

        const processedBlock = {
          number: block.number,
          hash: block.hash,
          parentHash: block.parentHash,
          timestamp: block.timestamp,
          transactions: transactions,
          transactionCount: transactions.length,
          gasUsed: Number(block.gasUsed),
          gasLimit: Number(block.gasLimit),
          miner: block.miner,
          contentChainTxs: contentChainTxs,
          hasContentChain: contentChainTxs.length > 0,
        };

        processedBlocks.push(processedBlock);
      }

      console.log(
        `🎯 Found ${totalContentChainTxs} ContentChain transactions across ${
          processedBlocks.filter((b) => b.hasContentChain).length
        } blocks`
      );

      // Sort blocks by number for sequential animation
      processedBlocks.sort((a, b) => a.number - b.number);

      setRealBlocks(processedBlocks);

      setChainStats({
        totalTransactions: totalContentChainTxs,
        activeContracts: 5,
        totalBlocks: processedBlocks.length,
        latestBlockNumber: currentBlockNumber,
      });

      setFetchProgress("");
      setLoading(false);
      setHasInitialData(true);
    } catch (err) {
      console.error("❌ Error fetching blockchain data:", err);
      setError(err.message);
      setFetchProgress("");
      setLoading(false);
    }
  };

  // Initial fetch only once
  useEffect(() => {
    fetchBlockchainData();
  }, []);

  // Auto-refresh ONLY in live mode - every 60 seconds
  useEffect(() => {
    if (!isLiveMode || !hasInitialData) return;

    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing blockchain data (Live Mode)...");
      fetchBlockchainData();
    }, 60000); // 60 seconds - much less aggressive

    return () => clearInterval(interval);
  }, [isLiveMode, hasInitialData]);

  // Animate blocks appearing one by one with delay - ONLY NEW BLOCKS
  useEffect(() => {
    if (!realBlocks || realBlocks.length === 0) return;

    const ccBlocks = realBlocks.filter((b) => b.hasContentChain);
    const otherBlocks = realBlocks.filter((b) => !b.hasContentChain);

    let blocksToShow;
    if (ccBlocks.length >= 10) {
      blocksToShow = ccBlocks.slice(-12);
    } else {
      blocksToShow = [...ccBlocks, ...otherBlocks.slice(-5)]
        .sort((a, b) => a.number - b.number)
        .slice(-12);
    }

    // Create a map of current blocks by block number for fast lookup
    const currentBlockMap = new Map(animatingBlocks.map((b) => [b.number, b]));

    // Separate new and existing blocks
    const newBlocks = [];
    const updatedBlocks = [];

    blocksToShow.forEach((block) => {
      if (currentBlockMap.has(block.number)) {
        // Block already exists, keep the reference
        updatedBlocks.push(currentBlockMap.get(block.number));
      } else {
        // This is a new block
        newBlocks.push(block);
      }
    });

    // If there are no changes, don't update state
    if (
      newBlocks.length === 0 &&
      updatedBlocks.length === animatingBlocks.length
    ) {
      return;
    }

    if (newBlocks.length > 0) {
      console.log(`✨ Adding ${newBlocks.length} new blocks smoothly...`);

      // Add new blocks one by one with delay
      let currentBlocks = [...updatedBlocks];

      newBlocks.forEach((block, index) => {
        setTimeout(() => {
          setAnimatingBlocks((prev) => {
            // Double-check block doesn't exist
            if (prev.some((b) => b.number === block.number)) return prev;
            // Add new block and sort by block number
            return [...prev, block].sort((a, b) => a.number - b.number);
          });
        }, index * 600); // 600ms delay between each new block
      });
    } else if (updatedBlocks.length < animatingBlocks.length) {
      // Some blocks were removed (older blocks dropped off)
      console.log(`🔄 Updating block list (${updatedBlocks.length} blocks)...`);
      setAnimatingBlocks(updatedBlocks);
    }

    setDisplayBlocks(blocksToShow);
  }, [realBlocks]);

  // Auto-scroll to latest block as they appear
  useEffect(() => {
    if (autoScroll && animatingBlocks.length > 0 && containerRef.current) {
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTo({
            left: containerRef.current.scrollWidth,
            behavior: "smooth",
          });
        }
      }, 100);
    }
  }, [animatingBlocks, autoScroll]);

  const getBlockColor = (block) => {
    if (block.hasContentChain && block.contentChainTxs.length > 0) {
      const firstTx = block.contentChainTxs[0];
      const toAddress = firstTx.to?.toLowerCase();
      return (
        CONTRACT_COLORS[toAddress] ||
        "from-purple-500 via-purple-600 to-purple-700"
      );
    }

    const txCount = block.transactionCount;
    if (txCount === 0) return "from-gray-600 via-gray-700 to-gray-800";
    if (txCount < 10) return "from-slate-500 via-slate-600 to-slate-700";
    if (txCount < 50) return "from-slate-400 via-slate-500 to-slate-600";
    return "from-slate-300 via-slate-400 to-slate-500";
  };

  const getBlockIcon = (block) => {
    if (block.hasContentChain && block.contentChainTxs.length > 0) {
      const firstTx = block.contentChainTxs[0];
      const toAddress = firstTx.to?.toLowerCase();
      return CONTRACT_ICONS[toAddress] || Blocks;
    }
    return Blocks;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return date.toLocaleTimeString();
  };

  const formatHash = (hash) => {
    if (!hash) return "N/A";
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  const openInEtherscan = (type, value) => {
    const baseUrl = "https://sepolia.etherscan.io";
    if (type === "block") {
      window.open(`${baseUrl}/block/${value}`, "_blank");
    } else if (type === "tx") {
      window.open(`${baseUrl}/tx/${value}`, "_blank");
    } else if (type === "address") {
      window.open(`${baseUrl}/address/${value}`, "_blank");
    }
  };

  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  const BlockCard = React.memo(
    ({ block, isLatest }) => {
      const transactionHeights = useMemo(() => {
        const totalTransactions = block.transactionCount ?? 0;
        const count = Math.min(
          totalTransactions > 0 ? totalTransactions : 12,
          24
        );

        if (count === 0) {
          return [];
        }

        const txHashes = Array.isArray(block.transactions)
          ? block.transactions
          : [];

        return Array.from({ length: count }, (_, idx) => {
          const seedSource = txHashes[idx] || `${block.hash}-${idx}`;
          const seedSlice = seedSource.slice(-6);
          const seed = parseInt(seedSlice, 16) || 0;
          // Produce visible variation while keeping heights within bounds
          return 35 + (seed % 60);
        });
      }, [block.hash, block.transactionCount, block.transactions]);

      const graphData = transactionHeights.length
        ? transactionHeights
        : Array(12).fill(35);

      const minGraphValue = Math.min(...graphData, 0);
      const maxGraphValue = Math.max(...graphData, 100);
      const sparklinePoints = graphData
        .map((value, idx) => {
          const normalized =
            maxGraphValue === minGraphValue
              ? 0.5
              : (value - minGraphValue) / (maxGraphValue - minGraphValue);
          const x = (idx / Math.max(graphData.length - 1, 1)) * 100;
          const y = 95 - normalized * 80;
          return `${x},${y}`;
        })
        .join(" ");

      const totalTransactions = block.transactionCount ?? 0;
      const contentChainCount = block.contentChainTxs.length;

      const color = getBlockColor(block);
      const Icon = getBlockIcon(block);
      const isSelected = selectedBlock?.number === block.number;

      return (
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.5, x: -50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.5, x: 50 }}
          transition={{
            layout: { duration: 0.3, ease: "easeInOut" },
            opacity: { duration: 0.4 },
            scale: {
              type: "spring",
              stiffness: 100,
              damping: 15,
              duration: 0.5,
            },
            x: {
              type: "spring",
              stiffness: 100,
              damping: 15,
            },
          }}
          className="relative flex items-center flex-shrink-0"
          style={{ perspective: "1500px" }}
        >
          {/* Block Box with enhanced 3D effect */}
          <motion.div
            whileHover={{ scale: 1.08, y: -15, rotateY: 8, rotateX: 5 }}
            onClick={() => setSelectedBlock(isSelected ? null : block)}
            className={`relative cursor-pointer w-72 h-80 ${
              isSelected
                ? "ring-4 ring-purple-400 ring-offset-4 ring-offset-gray-900"
                : ""
            }`}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Latest Block Badge */}
            {isLatest && (
              <motion.div
                className="absolute -top-5 left-1/2 transform -translate-x-1/2 z-20"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0, scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                <div className="bg-gradient-to-r from-green-400 via-green-500 to-emerald-500 px-5 py-2 rounded-full text-sm font-black text-white shadow-2xl shadow-green-500/60 flex items-center gap-2 border-2 border-green-300/50">
                  <Zap className="w-4 h-4" fill="currentColor" />
                  LATEST BLOCK
                </div>
              </motion.div>
            )}

            {/* ContentChain Badge */}
            {block.hasContentChain && (
              <motion.div
                className="absolute -top-5 -right-4 z-20"
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              >
                <div className="bg-gradient-to-br from-purple-400 via-purple-500 to-pink-500 px-4 py-1.5 rounded-full text-sm font-black text-white shadow-2xl shadow-purple-500/60 border-2 border-purple-300/50">
                  {block.contentChainTxs.length} CC TX
                </div>
              </motion.div>
            )}

            {/* Block Body */}
            <div
              className={`h-full glass-premium rounded-2xl border-2 ${
                block.hasContentChain
                  ? "border-purple-400/60 shadow-2xl shadow-purple-500/40"
                  : "border-gray-600/40 shadow-2xl shadow-gray-700/30"
              } p-6 flex flex-col justify-between bg-gradient-to-br ${color} relative overflow-hidden`}
            >
              {/* Animated Grid Background */}
              <motion.div
                className="absolute inset-0 opacity-10"
                animate={{
                  backgroundPosition: ["0% 0%", "100% 100%"],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, transparent, transparent 15px, rgba(255,255,255,.3) 15px, rgba(255,255,255,.3) 30px)",
                  backgroundSize: "200% 200%",
                }}
              />

              {/* Glowing orbs */}
              {block.hasContentChain && (
                <>
                  <motion.div
                    className="absolute -top-10 -right-10 w-40 h-40 bg-purple-400 rounded-full blur-3xl opacity-25"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.25, 0.4, 0.25],
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                  <motion.div
                    className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-400 rounded-full blur-3xl opacity-20"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.2, 0.35, 0.2],
                    }}
                    transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                  />
                </>
              )}

              {/* Block Header */}
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20"
                      animate={
                        block.hasContentChain ? { rotate: [0, 360] } : {}
                      }
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Icon className="w-6 h-6 text-white drop-shadow-lg" />
                    </motion.div>
                    <div>
                      <span className="text-xs text-white/70 font-bold uppercase tracking-wider">
                        Block
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openInEtherscan("block", block.number);
                    }}
                    className="p-2 hover:bg-white/20 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/10"
                  >
                    <ExternalLink className="w-4 h-4 text-white drop-shadow-lg" />
                  </button>
                </div>

                <div className="mb-5">
                  <motion.p
                    className="text-4xl font-black text-white mb-2 drop-shadow-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                  >
                    #{block.number}
                  </motion.p>
                  <p className="text-sm text-white/80 flex items-center gap-2 font-semibold">
                    <Clock className="w-4 h-4" />
                    {formatTimestamp(block.timestamp)}
                  </p>
                </div>

                {/* Block Stats */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/10">
                    <span className="text-white/80 font-semibold">
                      Total TXs
                    </span>
                    <span className="text-white font-black text-lg">
                      {block.transactionCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm bg-white/10 backdrop-blur-sm rounded-lg p-2.5 border border-white/10">
                    <span className="text-white/80 font-semibold">
                      Gas Used
                    </span>
                    <span className="text-white font-black text-lg">
                      {((block.gasUsed / block.gasLimit) * 100).toFixed(1)}%
                    </span>
                  </div>
                  {block.hasContentChain && (
                    <div className="flex items-center justify-between text-sm bg-purple-400/20 backdrop-blur-sm rounded-lg p-2.5 border border-purple-300/30">
                      <span className="text-white font-semibold">CC TXs</span>
                      <motion.span
                        className="text-white font-black text-lg"
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        {block.contentChainTxs.length}
                      </motion.span>
                    </div>
                  )}
                </div>

                {/* Contract Names */}
                {block.hasContentChain && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      ...new Set(
                        block.contentChainTxs.map((tx) => tx.contractName)
                      ),
                    ].map((name, i) => (
                      <motion.span
                        key={i}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4 + i * 0.1 }}
                        className="text-xs px-3 py-1.5 bg-purple-400/30 text-white rounded-full border border-purple-300/40 backdrop-blur-sm font-bold"
                      >
                        {name}
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>

              {/* Transaction Activity - ALWAYS VISIBLE */}
              <div className="relative z-10 mt-auto pt-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs text-white/90 font-black uppercase tracking-wide flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    TX Activity
                  </p>
                  <span className="text-xs text-white/70 font-bold">
                    {totalTransactions} Total
                  </span>
                </div>
                <div className="relative">
                  {graphData.length > 0 ? (
                    <>
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full opacity-60"
                      >
                        <defs>
                          <linearGradient
                            id={`spark-${block.number}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="0%"
                          >
                            <stop
                              offset="0%"
                              stopColor="rgba(168, 85, 247, 0.65)"
                            />
                            <stop
                              offset="100%"
                              stopColor="rgba(236, 72, 153, 0.65)"
                            />
                          </linearGradient>
                        </defs>
                        <polyline
                          fill="none"
                          stroke={`url(#spark-${block.number})`}
                          strokeWidth="1.8"
                          points={sparklinePoints}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="flex items-end gap-1 h-24 bg-black/40 rounded-xl p-3 backdrop-blur-sm border-2 border-white/20 overflow-hidden relative">
                        {graphData.map((height, i) => {
                          const isCC = i < contentChainCount;
                          return (
                            <motion.div
                              key={`tx-${block.number}-${i}`}
                              className={`flex-1 rounded-t-lg min-w-[4px] ${
                                isCC
                                  ? "bg-gradient-to-t from-purple-600 via-purple-400 to-pink-300 shadow-lg shadow-purple-400/70 border-t-2 border-pink-200"
                                  : "bg-gradient-to-t from-gray-300 via-gray-100 to-white shadow-md"
                              }`}
                              initial={{ height: 0, opacity: 0, scaleY: 0 }}
                              animate={{
                                height: `${height}%`,
                                opacity: 1,
                                scaleY: 1,
                              }}
                              whileHover={{
                                scale: 1.25,
                                height: "98%",
                                zIndex: 10,
                                boxShadow: isCC
                                  ? "0 0 18px rgba(168, 85, 247, 0.8)"
                                  : "0 0 12px rgba(255, 255, 255, 0.6)",
                              }}
                              transition={{
                                delay: i * 0.035,
                                duration: 0.65,
                                type: "spring",
                                stiffness: 140,
                                damping: 14,
                              }}
                              title={
                                isCC
                                  ? `ContentChain TX ${i + 1}`
                                  : `Regular TX ${i + 1}`
                              }
                            />
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="h-24 bg-black/30 rounded-xl flex items-center justify-center border-2 border-white/10">
                      <div className="text-center">
                        <p className="text-white/40 text-xs font-semibold">
                          No transactions
                        </p>
                        <p className="text-white/20 text-[10px] mt-1">
                          Empty block
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {contentChainCount > 0 && (
                  <div className="mt-3 bg-purple-500/20 border border-purple-400/40 rounded-lg px-3 py-2 flex items-center justify-between">
                    <p className="text-xs text-purple-200 font-bold flex items-center gap-1">
                      <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                      ContentChain
                    </p>
                    <span className="text-sm text-purple-100 font-black">
                      {contentChainCount} TX
                    </span>
                  </div>
                )}
              </div>

              {/* Block Hash */}
              <div className="relative z-10 mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Hash className="w-4 h-4 text-white/70" />
                  <span className="text-xs text-white/70 font-bold uppercase tracking-wide">
                    Block Hash
                  </span>
                </div>
                <p className="text-xs font-mono text-white/90 truncate bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                  {formatHash(block.hash)}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Chain Link Connector - Animated (show if not the latest block) */}
          {!isLatest && (
            <div className="relative flex items-center mx-3">
              {/* Connection Line with animation */}
              <motion.div
                className="w-20 h-1.5 bg-gradient-to-r from-purple-400 via-purple-300 to-purple-400 relative overflow-hidden rounded-full shadow-lg shadow-purple-400/50"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  delay: 0.5,
                  duration: 0.8,
                  ease: "easeOut",
                }}
              >
                {/* Flowing light effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent"
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{
                    duration: 1.5,
                    delay: 0.5,
                  }}
                />
              </motion.div>

              {/* Chain Link Icon */}
              <motion.div
                className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  delay: 0.6,
                  type: "spring",
                  stiffness: 200,
                }}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full flex items-center justify-center border-2 border-purple-400 shadow-xl shadow-purple-400/60">
                  <LinkIcon className="w-5 h-5 text-purple-300" />
                </div>
              </motion.div>

              {/* Particle traveling along the link */}
              <motion.div
                className="absolute left-0 w-2.5 h-2.5 bg-purple-300 rounded-full shadow-lg shadow-purple-300/80"
                initial={{ x: 0, opacity: 0 }}
                animate={{ x: 80, opacity: [0, 1, 0] }}
                transition={{
                  duration: 1.2,
                  delay: 0.7,
                  ease: "easeInOut",
                }}
              />
            </div>
          )}
        </motion.div>
      );
    },
    (prevProps, nextProps) => {
      // Prevent re-render if the block data hasn't changed
      // Return true to SKIP re-render, false to re-render
      const shouldSkip =
        prevProps.block.number === nextProps.block.number &&
        prevProps.isLatest === nextProps.isLatest;

      return shouldSkip;
    }
  );

  BlockCard.displayName = "BlockCard";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950/30 to-gray-950 p-6 md:p-10">
      <div className="max-w-full mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="flex items-center justify-center gap-4 mb-6">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            >
              <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/50">
                <Blocks className="w-10 h-10 md:w-12 md:h-12 text-white" />
              </div>
            </motion.div>
          </div>
          <h1 className="text-4xl md:text-6xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent mb-5 md:mb-6 tracking-tight">
            ContentChain Live Blockchain
          </h1>
          <p className="text-lg md:text-2xl text-gray-300 max-w-4xl mx-auto mb-6 md:mb-8 px-4 font-medium">
            Watch blocks connect in real-time as they form the blockchain
          </p>

          {/* Live Stats Bar */}
          <div className="flex items-center justify-center gap-6 md:gap-10 text-sm md:text-base flex-wrap">
            <div className="flex items-center gap-3 glass-premium px-5 py-3 rounded-full border border-white/10">
              <motion.div
                className="w-3 h-3 md:w-4 md:h-4 bg-green-400 rounded-full shadow-lg shadow-green-400/60"
                animate={{
                  opacity: isLiveMode ? [1, 0.4, 1] : 1,
                  scale: isLiveMode ? [1, 1.2, 1] : 1,
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-gray-200 font-bold">
                {isLiveMode ? "Live Mode" : "Static Mode"}
              </span>
            </div>
            <div className="flex items-center gap-3 glass-premium px-5 py-3 rounded-full border border-white/10">
              <Activity className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
              <span className="text-gray-200 font-bold">
                Block #{chainStats.latestBlockNumber}
              </span>
            </div>
            <div className="flex items-center gap-3 glass-premium px-5 py-3 rounded-full border border-white/10">
              <Database className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />
              <span className="text-gray-200 font-bold">
                {chainStats.totalTransactions} CC TXs
              </span>
            </div>
            <div className="flex items-center gap-3 glass-premium px-5 py-3 rounded-full border border-white/10">
              <Zap className="w-4 h-4 md:w-5 md:h-5 text-yellow-400" />
              <span className="text-gray-200 font-bold">
                {gasPrice.standard} Gwei
              </span>
            </div>
          </div>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3 md:gap-5 flex-wrap"
        >
          <button
            onClick={() => setIsLiveMode(!isLiveMode)}
            className={`px-6 md:px-8 py-3 md:py-4 rounded-2xl font-black flex items-center gap-3 transition-all text-sm md:text-base shadow-xl ${
              isLiveMode
                ? "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-green-500/50"
                : "glass-premium border border-white/10 text-gray-200 hover:bg-white/10"
            }`}
          >
            {isLiveMode ? (
              <>
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
                <span className="hidden md:inline">
                  Stop Live Updates (60s)
                </span>
                <span className="md:hidden">Stop Live</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 md:w-6 md:h-6" />
                <span className="hidden md:inline">Enable Live Updates</span>
                <span className="md:hidden">Go Live</span>
              </>
            )}
          </button>

          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`px-6 md:px-8 py-3 md:py-4 rounded-2xl font-black flex items-center gap-3 transition-all text-sm md:text-base shadow-xl ${
              autoScroll
                ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-purple-500/50"
                : "glass-premium border border-white/10 text-gray-200 hover:bg-white/10"
            }`}
          >
            <Activity className="w-5 h-5 md:w-6 md:h-6" />
            <span className="hidden md:inline">
              {autoScroll ? "Auto-Scroll ON" : "Auto-Scroll OFF"}
            </span>
            <span className="md:hidden">{autoScroll ? "Auto" : "Manual"}</span>
          </button>

          <button
            onClick={fetchBlockchainData}
            disabled={loading}
            className="px-6 md:px-8 py-3 md:py-4 glass-premium rounded-2xl font-black flex items-center gap-3 transition-all disabled:opacity-50 text-sm md:text-base border border-white/10 text-gray-200 hover:bg-white/10 shadow-xl"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 md:w-6 md:h-6 animate-spin" />
                <span className="hidden md:inline">Loading...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-5 h-5 md:w-6 md:h-6" />
                <span className="hidden md:inline">Refresh Chain</span>
                <span className="md:hidden">Refresh</span>
              </>
            )}
          </button>
        </motion.div>

        {/* Progress Indicator */}
        {loading && fetchProgress && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="glass-premium px-6 py-3 rounded-full inline-flex items-center gap-3 border border-purple-400/30">
              <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
              <p className="text-purple-300 text-sm font-bold">
                {fetchProgress}
              </p>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-premium border-2 border-red-400/50 rounded-2xl p-6 flex items-start gap-4 shadow-2xl shadow-red-500/20"
          >
            <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-black mb-2 text-lg">
                Error Loading Data
              </p>
              <p className="text-red-300 text-sm mb-3">{error}</p>
              <p className="text-red-300/80 text-xs">
                Please check your Alchemy API key in .env file
                (VITE_ALCHEMY_API_KEY)
              </p>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && animatingBlocks.length === 0 && !error && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-20 h-20 border-4 border-purple-400 border-t-transparent rounded-full mx-auto mb-6"
              />
              <p className="text-gray-200 text-xl font-bold mb-3">
                Scanning Sepolia blockchain...
              </p>
              <p className="text-gray-400 text-base">
                {fetchProgress || "Looking for ContentChain transactions"}
              </p>
            </div>
          </div>
        )}

        {/* No Data State */}
        {!loading && animatingBlocks.length === 0 && !error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center py-24"
          >
            <div className="text-center glass-premium p-12 rounded-3xl border border-yellow-400/30 shadow-2xl shadow-yellow-500/20 max-w-3xl mx-4">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <AlertCircle className="w-24 h-24 text-yellow-400 mx-auto mb-8" />
              </motion.div>
              <h3 className="text-gray-100 text-3xl font-black mb-6">
                No ContentChain Transactions Found
              </h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">
                We searched the last 5,000 blocks but didn't find any
                transactions to your ContentChain contracts.
              </p>
              <div className="bg-purple-500/10 border border-purple-400/30 rounded-2xl p-6 mb-6">
                <p className="text-purple-200 font-bold text-lg mb-2">
                  💡 How to see your transactions here:
                </p>
                <ul className="text-purple-300 text-left space-y-2 max-w-xl mx-auto">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Upload content to ContentChain</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Purchase a license from the marketplace</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>Interact with any ContentChain smart contract</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={fetchBlockchainData}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-black rounded-2xl transition-all shadow-xl shadow-purple-500/50 flex items-center gap-3 mx-auto"
              >
                <RotateCcw className="w-5 h-5" />
                Refresh to Check Again
              </button>
            </div>
          </motion.div>
        )}

        {/* Blockchain Chain - Sequential Animation */}
        {!loading && animatingBlocks.length > 0 && (
          <div className="relative">
            {/* Left Scroll Button */}
            <button
              onClick={scrollLeft}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 glass-premium hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all shadow-2xl border border-white/10"
            >
              <ChevronLeft className="w-6 h-6 md:w-7 md:h-7 text-purple-300" />
            </button>

            {/* Blockchain Container */}
            <div
              ref={containerRef}
              className="overflow-x-auto pb-10 scrollbar-custom rounded-2xl"
            >
              <div className="flex items-center gap-0 min-w-max px-6 md:px-10 py-16">
                {/* Genesis Block Marker */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                  className="flex flex-col items-center mr-8"
                >
                  <motion.div
                    className="w-24 h-24 md:w-28 md:h-28 bg-gradient-to-br from-purple-500 via-purple-600 to-pink-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/60 mb-3 border-4 border-purple-300/50"
                    animate={{
                      boxShadow: [
                        "0 0 40px rgba(168, 85, 247, 0.6)",
                        "0 0 60px rgba(168, 85, 247, 0.8)",
                        "0 0 40px rgba(168, 85, 247, 0.6)",
                      ],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Zap
                      className="w-12 h-12 md:w-14 md:h-14 text-white"
                      fill="currentColor"
                    />
                  </motion.div>
                  <p className="text-sm text-gray-400 font-black uppercase tracking-widest">
                    GENESIS
                  </p>
                </motion.div>

                {/* Blocks appearing sequentially - with smooth transitions */}
                <AnimatePresence mode="sync">
                  {animatingBlocks.map((block, index) => (
                    <BlockCard
                      key={`block-${block.number}`}
                      block={block}
                      isLatest={index === animatingBlocks.length - 1}
                    />
                  ))}
                </AnimatePresence>

                {/* Latest Block Indicator - appears after all blocks */}
                {animatingBlocks.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: animatingBlocks.length * 0.8 + 0.5,
                      duration: 0.8,
                    }}
                    className="flex flex-col items-center ml-8"
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.15, 1],
                        boxShadow: [
                          "0 0 40px rgba(34, 197, 94, 0.6)",
                          "0 0 70px rgba(34, 197, 94, 0.9)",
                          "0 0 40px rgba(34, 197, 94, 0.6)",
                        ],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-24 h-24 md:w-28 md:h-28 bg-gradient-to-br from-green-400 via-green-500 to-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-green-500/60 mb-3 border-4 border-green-300/50"
                    >
                      <Activity className="w-12 h-12 md:w-14 md:h-14 text-white" />
                    </motion.div>
                    <p className="text-sm text-gray-400 font-black uppercase tracking-widest">
                      LIVE
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Right Scroll Button */}
            <button
              onClick={scrollRight}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 glass-premium hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all shadow-2xl border border-white/10"
            >
              <ChevronRight className="w-6 h-6 md:w-7 md:h-7 text-purple-300" />
            </button>

            {/* Scroll Hint */}
            <motion.div
              className="absolute right-20 md:right-24 top-1/2 transform -translate-y-1/2 glass-premium px-5 py-3 rounded-full hidden md:block border border-purple-400/30"
              animate={{ x: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <p className="text-sm text-purple-200 font-bold">
                Scroll to explore →
              </p>
            </motion.div>
          </div>
        )}

        {/* Selected Block Details */}
        <AnimatePresence>
          {selectedBlock && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="glass-premium p-8 md:p-10 rounded-3xl border-2 border-purple-400/50 shadow-2xl shadow-purple-500/30"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                  Block #{selectedBlock.number} Details
                </h2>
                <button
                  onClick={() => setSelectedBlock(null)}
                  className="text-gray-400 hover:text-white transition-colors text-3xl w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-xl"
                >
                  ✕
                </button>
              </div>
              <div className="text-center text-gray-300 text-lg">
                <p className="mb-4">
                  <strong>Block Number:</strong> #{selectedBlock.number}
                </p>
                <p className="mb-4">
                  <strong>Timestamp:</strong>{" "}
                  {new Date(selectedBlock.timestamp * 1000).toLocaleString()}
                </p>
                <p className="mb-4">
                  <strong>Transactions:</strong>{" "}
                  {selectedBlock.transactionCount}
                </p>
                <p className="mb-4">
                  <strong>ContentChain TXs:</strong>{" "}
                  {selectedBlock.contentChainTxs.length}
                </p>
                <button
                  onClick={() => openInEtherscan("block", selectedBlock.number)}
                  className="mt-6 px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold flex items-center gap-2 mx-auto hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                >
                  View on Etherscan
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Dashboard */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
        >
          <div className="glass-premium p-6 md:p-8 rounded-2xl border border-white/10 hover:border-blue-400/50 transition-all">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-400/30">
                <Blocks className="w-6 h-6 md:w-7 md:h-7 text-blue-400" />
              </div>
              <span className="text-sm md:text-base text-gray-300 font-bold">
                Tracked Blocks
              </span>
            </div>
            <p className="text-3xl md:text-4xl font-black text-white">
              {chainStats.totalBlocks}
            </p>
          </div>

          <div className="glass-premium p-6 md:p-8 rounded-2xl border border-white/10 hover:border-purple-400/50 transition-all">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-purple-500/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                <Database className="w-6 h-6 md:w-7 md:h-7 text-purple-400" />
              </div>
              <span className="text-sm md:text-base text-gray-300 font-bold">
                CC TXs
              </span>
            </div>
            <p className="text-3xl md:text-4xl font-black text-white">
              {chainStats.totalTransactions}
            </p>
          </div>

          <div className="glass-premium p-6 md:p-8 rounded-2xl border border-white/10 hover:border-green-400/50 transition-all">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-green-500/20 rounded-xl flex items-center justify-center border border-green-400/30">
                <Zap className="w-6 h-6 md:w-7 md:h-7 text-green-400" />
              </div>
              <span className="text-sm md:text-base text-gray-300 font-bold">
                Gas Price
              </span>
            </div>
            <p className="text-2xl md:text-4xl font-black text-white">
              {gasPrice.standard}{" "}
              <span className="text-base md:text-xl">Gwei</span>
            </p>
          </div>

          <div className="glass-premium p-6 md:p-8 rounded-2xl border border-white/10 hover:border-pink-400/50 transition-all">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-pink-500/20 rounded-xl flex items-center justify-center border border-pink-400/30">
                <Shield className="w-6 h-6 md:w-7 md:h-7 text-pink-400" />
              </div>
              <span className="text-sm md:text-base text-gray-300 font-bold">
                Contracts
              </span>
            </div>
            <p className="text-3xl md:text-4xl font-black text-white">
              {chainStats.activeContracts}
            </p>
          </div>
        </motion.div>

        {/* Contract Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-premium p-6 md:p-8 rounded-2xl border border-white/10"
        >
          <h3 className="text-xl md:text-2xl font-black text-white mb-6 flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-400" />
            ContentChain Smart Contracts (Sepolia)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-5">
            {Object.entries(CONTRACTS).map(([name, address]) => {
              const Icon = CONTRACT_ICONS[address.toLowerCase()];
              return (
                <button
                  key={name}
                  onClick={() => openInEtherscan("address", address)}
                  className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all group border border-white/10 hover:border-purple-400/50"
                >
                  <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-purple-500/30 transition-colors border border-purple-400/30">
                    <Icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm md:text-base font-black text-white truncate">
                      {name}
                    </p>
                    <p className="text-xs text-gray-400 font-mono truncate">
                      {formatHash(address)}
                    </p>
                  </div>
                  <ExternalLink className="w-5 h-5 text-gray-500 group-hover:text-purple-400 flex-shrink-0 transition-colors" />
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Info Panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-premium p-6 md:p-8 rounded-2xl border border-blue-400/30"
        >
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center flex-shrink-0 border border-blue-400/30">
              <Activity className="w-7 h-7 text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl md:text-2xl font-black text-white mb-4">
                How This Visualization Works
              </h3>
              <div className="space-y-4">
                <p className="text-gray-200 text-base leading-relaxed">
                  This page shows{" "}
                  <span className="text-purple-300 font-bold">
                    real blocks from the Sepolia testnet
                  </span>{" "}
                  via Alchemy. We search the last 5,000 blocks to find
                  transactions to your ContentChain smart contracts and display
                  them as connected 3D blocks, simulating how blocks link
                  together on the blockchain.
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-purple-500/10 border border-purple-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-4 h-4 bg-purple-400 rounded-full" />
                      <span className="text-purple-200 font-bold text-sm">
                        Purple Blocks
                      </span>
                    </div>
                    <p className="text-purple-300/80 text-xs">
                      Blocks containing ContentChain transactions
                    </p>
                  </div>
                  <div className="bg-green-500/10 border border-green-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-4 h-4 bg-green-400 rounded-full animate-pulse" />
                      <span className="text-green-200 font-bold text-sm">
                        Latest Badge
                      </span>
                    </div>
                    <p className="text-green-300/80 text-xs">
                      The most recently mined block
                    </p>
                  </div>
                  <div className="bg-gray-500/10 border border-gray-400/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-4 h-4 bg-gray-400 rounded-full" />
                      <span className="text-gray-200 font-bold text-sm">
                        Gray Blocks
                      </span>
                    </div>
                    <p className="text-gray-300/80 text-xs">
                      Recent blocks without CC transactions
                    </p>
                  </div>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-xl p-4">
                  <p className="text-yellow-200 text-sm">
                    <span className="font-black">💡 Tip:</span> Enable{" "}
                    <span className="text-yellow-100 font-bold">Live Mode</span>{" "}
                    to automatically refresh every 60 seconds and see new blocks
                    appear in real-time!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Custom Styles */}
      <style jsx>{`
        .glass-premium {
          background: rgba(17, 24, 39, 0.6);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        .scrollbar-custom::-webkit-scrollbar {
          height: 10px;
        }

        .scrollbar-custom::-webkit-scrollbar-thumb {
          background: linear-gradient(to right, #a855f7, #ec4899);
          border-radius: 10px;
        }

        .scrollbar-custom::-webkit-scrollbar-track {
          background-color: rgba(31, 41, 55, 0.5);
          border-radius: 10px;
        }

        * {
          scrollbar-width: thin;
          scrollbar-color: #a855f7 rgba(31, 41, 55, 0.5);
        }
      `}</style>
    </div>
  );
};

export default LiveBlockchainChain;
