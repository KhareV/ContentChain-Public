import { createContext, useContext, useState, useEffect } from "react";
import {
  fetchLatestBlockNumber,
  fetchBlockRange,
  fetchGasPrice,
  fetchContentChainStats,
  fetchContractTransactions,
  CONTRACTS,
} from "../utils/etherscan";

// Create Context
const BlockchainDataContext = createContext();

// Provider Component
export const BlockchainDataProvider = ({ children }) => {
  const [realBlocks, setRealBlocks] = useState([]);
  const [gasPrice, setGasPrice] = useState(null);
  const [chainStats, setChainStats] = useState(null);
  const [recentTxs, setRecentTxs] = useState([]);
  const [latestBlockNumber, setLatestBlockNumber] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Load blockchain data
  const loadBlockchainData = async () => {
    setLoading(true);
    try {
      console.log("🔍 Fetching live Sepolia blockchain data...");

      // Fetch latest block number
      const latestBlock = await fetchLatestBlockNumber().catch(() => null);

      if (!latestBlock) {
        console.info(
          "ℹ️ Live blockchain data unavailable - using simulation mode"
        );
        setIsLiveMode(false);
        setLoading(false);
        return;
      }

      setLatestBlockNumber(latestBlock);
      setIsLiveMode(true);
      console.log(`✅ Connected to Sepolia - Block #${latestBlock}`);

      // Fetch recent blocks (with error handling)
      const blocks = await fetchBlockRange(latestBlock, 20).catch(() => []);
      if (blocks && blocks.length > 0) {
        setRealBlocks(blocks.filter((b) => b !== null));
        console.log(
          `✅ Loaded ${blocks.filter((b) => b !== null).length} blocks`
        );
      }

      // Fetch gas prices
      const gas = await fetchGasPrice().catch(() => null);
      if (gas) {
        setGasPrice(gas);
        console.log(
          `✅ Gas prices: ${gas.low}/${gas.average}/${gas.high} Gwei`
        );
      }

      // Fetch ContentChain stats (this also fetches all transactions)
      const stats = await fetchContentChainStats().catch(() => null);
      if (stats) {
        setChainStats(stats);
        console.log(`✅ ContentChain: ${stats.totalTransactions} transactions`);

        // Get transactions from all contracts
        const allTransactions = [];
        for (const [contractName, contractInfo] of Object.entries(
          stats.byContract || {}
        )) {
          const txs = await fetchContractTransactions(
            contractInfo.address
          ).catch(() => []);
          allTransactions.push(...txs);
        }

        // Sort by timestamp (newest first) and take top 20
        const sortedTxs = allTransactions
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 20);

        if (sortedTxs.length > 0) {
          setRecentTxs(sortedTxs);
          console.log(
            `✅ Loaded ${sortedTxs.length} recent transactions from all contracts`
          );
        } else {
          console.warn("⚠️ No transactions found across all contracts");
          setRecentTxs([]);
        }
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.info("ℹ️ Running in simulation mode:", error.message);
      setIsLiveMode(false);
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount
  useEffect(() => {
    loadBlockchainData();

    // Auto-refresh every 30 seconds if in live mode
    const interval = setInterval(() => {
      if (isLiveMode) {
        loadBlockchainData();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const value = {
    // Data
    realBlocks,
    gasPrice,
    chainStats,
    recentTxs,
    latestBlockNumber,

    // Status
    loading,
    isLiveMode,
    lastUpdate,

    // Methods
    refresh: loadBlockchainData,
  };

  return (
    <BlockchainDataContext.Provider value={value}>
      {children}
    </BlockchainDataContext.Provider>
  );
};

// Custom Hook
export const useBlockchainData = () => {
  const context = useContext(BlockchainDataContext);
  if (!context)
    throw new Error(
      "useBlockchainData must be used within a BlockchainDataProvider"
    );
  return context;
};

// Helper hook for formatted data
export const useFormattedBlockchainData = () => {
  const data = useBlockchainData();

  // Format block gas data for charts
  const blockGasData = data.realBlocks.map((block) => ({
    number: block.number,
    gasUsed: ((block.gasUsed / block.gasLimit) * 100).toFixed(1),
    txCount: block.transactions,
    timestamp: new Date(block.timestamp).toLocaleTimeString(),
  }));

  // Format gas history for charts
  const gasHistory = data.realBlocks.map((block, idx) => ({
    block: data.realBlocks.length - idx,
    baseFee: block.baseFeePerGas,
  }));

  // Calculate network stats
  const networkStats = {
    avgGasUsage: data.realBlocks.length
      ? (
          data.realBlocks.reduce(
            (acc, b) => acc + (b.gasUsed / b.gasLimit) * 100,
            0
          ) / data.realBlocks.length
        ).toFixed(2)
      : 0,
    totalTransactions: data.realBlocks.reduce(
      (acc, b) => acc + b.transactions,
      0
    ),
    avgBlockTime:
      data.realBlocks.length > 1
        ? (
            (data.realBlocks[0].timestamp -
              data.realBlocks[data.realBlocks.length - 1].timestamp) /
            (data.realBlocks.length - 1) /
            1000
          ).toFixed(1)
        : 12,
  };

  return {
    ...data,
    blockGasData,
    gasHistory,
    networkStats,
  };
};
