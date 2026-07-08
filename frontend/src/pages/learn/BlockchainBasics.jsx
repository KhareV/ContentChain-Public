import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Blocks,
  Link2,
  Lock,
  Database,
  Network,
  ArrowRight,
  Hash,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";
import { useAccount } from "wagmi";
import axios from "axios";

const BlockchainBasics = () => {
  const { address } = useAccount();
  const [activeSection, setActiveSection] = useState("blocks");
  const [recentBlocks, setRecentBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [loading, setLoading] = useState(false);
  const [realTransactions, setRealTransactions] = useState([]);
  const [networkStats, setNetworkStats] = useState({
    avgBlockTime: 12,
    totalBlocks: 0,
    avgGasUsed: 0,
  });

  // Fetch real Sepolia blocks using JSON-RPC
  useEffect(() => {
    const fetchRecentBlocks = async () => {
      setLoading(true);
      try {
        // Use Alchemy RPC endpoint for reliable access
        const rpcUrl =
          import.meta.env.VITE_SEPOLIA_RPC_URL || "https://rpc.sepolia.org";

        // Get latest block number
        const blockNumberResponse = await axios.post(rpcUrl, {
          jsonrpc: "2.0",
          method: "eth_blockNumber",
          params: [],
          id: 1,
        });

        if (blockNumberResponse.data.result) {
          const latestBlockHex = blockNumberResponse.data.result;
          const latestBlockNum = parseInt(latestBlockHex, 16);

          // Fetch last 5 blocks
          const blockPromises = [];
          for (let i = 0; i < 5; i++) {
            const blockHex = "0x" + (latestBlockNum - i).toString(16);
            blockPromises.push(
              axios.post(rpcUrl, {
                jsonrpc: "2.0",
                method: "eth_getBlockByNumber",
                params: [blockHex, true],
                id: i + 2,
              })
            );
          }

          const blocks = await Promise.all(blockPromises);
          const blockData = blocks
            .map((b) => b.data.result)
            .filter((b) => b && typeof b === "object");

          console.log("Fetched blocks:", blockData);
          if (blockData.length > 0) {
            setRecentBlocks(blockData);

            // Extract real transactions from blocks for Merkle tree demo
            const allTxs = [];
            blockData.forEach((block) => {
              if (
                Array.isArray(block.transactions) &&
                block.transactions.length > 0
              ) {
                // Get first 4 transactions from blocks that have them
                block.transactions.slice(0, 4).forEach((tx) => {
                  if (typeof tx === "object" && tx.hash) {
                    allTxs.push(tx);
                  }
                });
              }
            });
            setRealTransactions(allTxs.slice(0, 8)); // Keep max 8 for visualization

            // Calculate network stats from real data
            if (blockData.length >= 2) {
              const timestamps = blockData.map((b) =>
                parseInt(b.timestamp, 16)
              );
              const timeDiffs = [];
              for (let i = 0; i < timestamps.length - 1; i++) {
                timeDiffs.push(timestamps[i] - timestamps[i + 1]);
              }
              const avgBlockTime =
                timeDiffs.length > 0
                  ? Math.round(
                      timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length
                    )
                  : 12;

              const avgGas = Math.round(
                blockData.reduce(
                  (sum, b) => sum + parseInt(b.gasUsed || "0", 16),
                  0
                ) / blockData.length
              );

              setNetworkStats({
                avgBlockTime,
                totalBlocks: parseInt(blockData[0].number, 16),
                avgGasUsed: avgGas,
              });
            }
          } else {
            console.warn("No block data received, using sample data");
            const sampleData = getSampleBlocks();
            setRecentBlocks(sampleData);
            // Set sample network stats
            setNetworkStats({
              avgBlockTime: 12,
              totalBlocks: parseInt(sampleData[0].number, 16),
              avgGasUsed: 1800000,
            });
          }
        } else {
          console.warn("No block number received, using sample data");
          const sampleData = getSampleBlocks();
          setRecentBlocks(sampleData);
          // Set sample network stats
          setNetworkStats({
            avgBlockTime: 12,
            totalBlocks: parseInt(sampleData[0].number, 16),
            avgGasUsed: 1800000,
          });
        }
      } catch (error) {
        console.error("Error fetching blocks:", error);
        console.error("Error details:", {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        // Use sample data as fallback
        const sampleData = getSampleBlocks();
        setRecentBlocks(sampleData);
        // Set sample network stats
        setNetworkStats({
          avgBlockTime: 12,
          totalBlocks: parseInt(sampleData[0].number, 16),
          avgGasUsed: 1800000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRecentBlocks();
  }, []);

  const getSampleBlocks = () => {
    const now = Math.floor(Date.now() / 1000);
    return [
      {
        number: "0x5a9b2c",
        hash: "0x8f3c2e1d4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d",
        parentHash:
          "0x7e2d1c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f9",
        timestamp: `0x${(now - 60).toString(16)}`,
        miner: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
        transactions: ["0xabc123...", "0xdef456..."],
        gasUsed: "0x1a2b3c",
        gasLimit: "0x1c9c380",
        difficulty: "0x4e20",
      },
      {
        number: "0x5a9b2b",
        hash: "0x7e2d1c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f9",
        parentHash:
          "0x6d1c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f8e",
        timestamp: `0x${(now - 120).toString(16)}`,
        miner: "0x853d35Cc6634C0532925a3b844Bc9e7595f0cFc",
        transactions: ["0xghi789..."],
        gasUsed: "0x15a2f4",
        gasLimit: "0x1c9c380",
        difficulty: "0x4e20",
      },
      {
        number: "0x5a9b2a",
        hash: "0x6d1c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f8e",
        parentHash:
          "0x5c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f7d",
        timestamp: `0x${(now - 180).toString(16)}`,
        miner: "0x964e46Dd7745D1643D0543936a4c855Af1e8dcE",
        transactions: ["0xjkl012...", "0xmno345...", "0xpqr678..."],
        gasUsed: "0x2c4d8e",
        gasLimit: "0x1c9c380",
        difficulty: "0x4e20",
      },
      {
        number: "0x5a9b29",
        hash: "0x5c0b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0f7d",
        parentHash:
          "0x4b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0e6c",
        timestamp: `0x${(now - 240).toString(16)}`,
        miner: "0xa75f57Ee8866C5644D0644F1e9573F2a8b3d5Ee",
        transactions: ["0xstu901..."],
        gasUsed: "0x8f3a2",
        gasLimit: "0x1c9c380",
        difficulty: "0x4e20",
      },
      {
        number: "0x5a9b28",
        hash: "0x4b9a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0e6c",
        parentHash:
          "0x3a8f7e6d5c4b3a2918f7e6d5c4b3a291e0d9c8b7a6f5e4d3c2b1a0d5b",
        timestamp: `0x${(now - 300).toString(16)}`,
        miner: "0xb86g68Ff9977D6755E1755G2f0684G3b9c4e6Gf",
        transactions: ["0xvwx234...", "0xyz567..."],
        gasUsed: "0x1d5e7a",
        gasLimit: "0x1c9c380",
        difficulty: "0x4e20",
      },
    ];
  };

  const sections = [
    {
      id: "blocks",
      title: "Blockchain Structure",
      icon: Blocks,
      description: "Understanding blocks, chains, and cryptographic linking",
    },
    {
      id: "hashing",
      title: "Cryptographic Hashing",
      icon: Hash,
      description: "How SHA-256 and Keccak-256 secure blockchain data",
    },
    {
      id: "merkle",
      title: "Merkle Trees",
      icon: Database,
      description: "Efficient verification of transaction integrity",
    },
    {
      id: "consensus",
      title: "Consensus Mechanisms",
      icon: Users,
      description: "Proof of Work vs Proof of Stake comparison",
    },
  ];

  const renderBlockStructure = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Real-Time Sepolia Blocks
        </h3>
        <p className="text-gray-400 mb-6">
          Live data from Ethereum Sepolia testnet showing actual block structure
        </p>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
          </div>
        ) : recentBlocks && recentBlocks.length > 0 ? (
          <div className="space-y-4">
            {recentBlocks.map((block, index) => (
              <motion.div
                key={block?.hash || `block-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedBlock(block)}
                className="glass-dark p-4 rounded-xl cursor-pointer hover:border-purple-500/50 border-2 border-transparent transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                      <Blocks className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-white">
                        Block #
                        {block?.number
                          ? parseInt(block.number, 16).toLocaleString()
                          : "N/A"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {block?.timestamp
                          ? new Date(
                              parseInt(block.timestamp, 16) * 1000
                            ).toLocaleString()
                          : "Invalid Date"}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-gray-500">Transactions</p>
                    <p className="text-purple-400 font-mono">
                      {Array.isArray(block?.transactions)
                        ? block.transactions.length
                        : 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Gas Used</p>
                    <p className="text-blue-400 font-mono">
                      {block?.gasUsed
                        ? parseInt(block.gasUsed, 16).toLocaleString()
                        : "0"}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-1">Block Hash</p>
                  <p className="text-xs text-green-400 font-mono break-all">
                    {block?.hash || "N/A"}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No blocks available. Please try refreshing the page.</p>
          </div>
        )}
      </div>

      {selectedBlock && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-2xl border-2 border-blue-500/30"
        >
          <h4 className="text-xl font-bold mb-4 text-blue-400">
            Detailed Block Structure
          </h4>

          <div className="space-y-4">
            {[
              {
                label: "Block Number",
                value: selectedBlock?.number
                  ? parseInt(selectedBlock.number, 16)
                  : "N/A",
              },
              {
                label: "Timestamp",
                value: selectedBlock?.timestamp
                  ? new Date(
                      parseInt(selectedBlock.timestamp, 16) * 1000
                    ).toISOString()
                  : "Invalid Date",
              },
              {
                label: "Miner/Validator",
                value: selectedBlock?.miner || "N/A",
                mono: true,
              },
              {
                label: "Parent Hash",
                value: selectedBlock?.parentHash || "N/A",
                mono: true,
              },
              {
                label: "Block Hash",
                value: selectedBlock?.hash || "N/A",
                mono: true,
              },
              {
                label: "Gas Used",
                value: selectedBlock?.gasUsed
                  ? parseInt(selectedBlock.gasUsed, 16).toLocaleString()
                  : "0",
              },
              {
                label: "Gas Limit",
                value: selectedBlock?.gasLimit
                  ? parseInt(selectedBlock.gasLimit, 16).toLocaleString()
                  : "0",
              },
              {
                label: "Difficulty",
                value: selectedBlock?.difficulty
                  ? parseInt(selectedBlock.difficulty, 16).toLocaleString()
                  : "0",
              },
              {
                label: "Transactions",
                value: Array.isArray(selectedBlock?.transactions)
                  ? selectedBlock.transactions.length
                  : 0,
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-800/50 rounded-lg"
              >
                <span className="text-gray-400 text-sm mb-1 sm:mb-0">
                  {item.label}
                </span>
                <span
                  className={`text-white text-sm ${
                    item.mono ? "font-mono break-all" : "font-semibold"
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
            <h5 className="text-sm font-bold text-purple-400 mb-2">
              🔗 Blockchain Linking
            </h5>
            <p className="text-xs text-gray-400">
              Each block contains the hash of the previous block (Parent Hash),
              creating an immutable chain. Any modification to a past block
              would change its hash, breaking the entire chain.
            </p>
          </div>

          {selectedBlock?.number && (
            <a
              href={`https://sepolia.etherscan.io/block/${parseInt(
                selectedBlock.number,
                16
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 w-full btn-primary flex items-center justify-center gap-2"
            >
              View on Etherscan
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </motion.div>
      )}

      {/* Block Chain Visualization */}
      <div className="glass-card p-6 rounded-2xl border-2 border-green-500/30">
        <h4 className="text-xl font-bold mb-4 text-green-400">
          Chain Structure Visualization
        </h4>
        <div className="flex flex-wrap items-center gap-4 justify-center">
          {recentBlocks && recentBlocks.length > 0 ? (
            recentBlocks.slice(0, 4).map((block, index) => (
              <React.Fragment key={`chain-${block?.hash || index}`}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.2 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="text-center">
                      <Blocks className="w-8 h-8 mx-auto mb-1" />
                      <p className="text-xs font-bold">
                        #{parseInt(block?.number || "0", 16) % 1000}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2 font-mono">
                    {block?.hash?.slice(0, 8) || "0x000000"}...
                  </p>
                </motion.div>
                {index < 3 && (
                  <motion.div
                    key={`arrow-${index}`}
                    initial={{ width: 0 }}
                    animate={{ width: "auto" }}
                    transition={{ delay: index * 0.2 + 0.1 }}
                  >
                    <ArrowRight className="w-6 h-6 text-purple-400" />
                  </motion.div>
                )}
              </React.Fragment>
            ))
          ) : (
            <p className="text-gray-500">Loading blockchain data...</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderHashingDemo = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Cryptographic Hashing in Action
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum uses Keccak-256 hashing algorithm for block hashes,
          transaction hashes, and smart contract addresses.
        </p>

        {/* Real Block Hash Example */}
        {recentBlocks.length > 0 && (
          <div className="space-y-4">
            <div className="glass-dark p-4 rounded-xl">
              <h4 className="text-sm font-bold text-purple-400 mb-3">
                Real Block Hash Example
              </h4>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Block Number</p>
                  <p className="text-sm text-white font-mono">
                    {parseInt(recentBlocks[0].number, 16)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    Block Hash (Keccak-256)
                  </p>
                  <p className="text-sm text-green-400 font-mono break-all">
                    {recentBlocks[0].hash}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Parent Hash</p>
                  <p className="text-sm text-blue-400 font-mono break-all">
                    {recentBlocks[0].parentHash}
                  </p>
                </div>
              </div>
            </div>

            {/* Hash Properties */}
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: "Deterministic",
                  desc: "Same input always produces same hash",
                  icon: CheckCircle2,
                  color: "green",
                },
                {
                  title: "One-Way Function",
                  desc: "Cannot reverse hash to get original data",
                  icon: Lock,
                  color: "red",
                },
                {
                  title: "Avalanche Effect",
                  desc: "Small input change = completely different hash",
                  icon: Hash,
                  color: "purple",
                },
                {
                  title: "Fixed Length",
                  desc: "Always 256 bits (64 hexadecimal characters)",
                  icon: Database,
                  color: "blue",
                },
              ].map((prop, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 bg-${prop.color}-900/20 border border-${prop.color}-500/30 rounded-xl`}
                >
                  <prop.icon
                    className={`w-8 h-8 text-${prop.color}-400 mb-2`}
                  />
                  <h5 className={`font-bold text-${prop.color}-400 mb-1`}>
                    {prop.title}
                  </h5>
                  <p className="text-xs text-gray-400">{prop.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderMerkleTree = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Merkle Tree Structure
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum uses Merkle trees to efficiently verify transaction
          integrity. The Merkle root is stored in each block header.
        </p>

        {/* Real Transaction Merkle Root */}
        {recentBlocks.length > 0 && recentBlocks[0].transactionsRoot && (
          <div className="glass-dark p-4 rounded-xl mb-6">
            <h4 className="text-sm font-bold text-purple-400 mb-3">
              Real Merkle Root from Block #
              {parseInt(recentBlocks[0].number, 16)}
            </h4>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">
                  Transactions Root (Merkle Root)
                </p>
                <p className="text-sm text-purple-400 font-mono break-all">
                  {recentBlocks[0].transactionsRoot}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Receipts Root</p>
                <p className="text-sm text-blue-400 font-mono break-all">
                  {recentBlocks[0].receiptsRoot || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">State Root</p>
                <p className="text-sm text-green-400 font-mono break-all">
                  {recentBlocks[0].stateRoot}
                </p>
              </div>
              <div className="pt-2 border-t border-gray-700">
                <p className="text-xs text-gray-400">
                  <strong className="text-purple-400">
                    {Array.isArray(recentBlocks[0].transactions)
                      ? recentBlocks[0].transactions.length
                      : 0}
                  </strong>{" "}
                  transactions in this block
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Visual Merkle Tree */}
        <div className="bg-gray-900/50 p-6 rounded-xl">
          <div className="flex flex-col items-center space-y-4">
            {/* Root */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-mono text-xs text-center"
            >
              <div className="font-bold mb-1">Merkle Root</div>
              {recentBlocks.length > 0 && recentBlocks[0].transactionsRoot && (
                <div className="text-[10px] opacity-75">
                  {recentBlocks[0].transactionsRoot.slice(0, 12)}...
                </div>
              )}
            </motion.div>

            {/* Level 1 */}
            <div className="flex gap-8">
              {[1, 2].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="px-4 py-2 bg-blue-600/80 rounded-lg font-mono text-xs text-center"
                >
                  <div>Hash {i}</div>
                </motion.div>
              ))}
            </div>

            {/* Level 2 - Real Transaction Hashes */}
            <div className="flex gap-4 flex-wrap justify-center">
              {realTransactions.length > 0
                ? realTransactions.slice(0, 4).map((tx, i) => (
                    <motion.div
                      key={tx.hash}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="px-3 py-2 bg-green-600/80 rounded-lg font-mono text-[10px] text-center hover:bg-green-500/80 transition-colors cursor-pointer"
                      title={`Tx: ${tx.hash}`}
                    >
                      <div className="font-bold mb-1">Tx {i + 1}</div>
                      <div className="opacity-75">{tx.hash.slice(0, 8)}...</div>
                    </motion.div>
                  ))
                : [1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 }}
                      className="px-3 py-2 bg-green-600/80 rounded-lg font-mono text-xs"
                    >
                      Tx {i}
                    </motion.div>
                  ))}
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          {[
            {
              title: "Efficient Verification",
              desc: "Verify any transaction with O(log n) hashes",
            },
            {
              title: "Data Integrity",
              desc: "Any change invalidates the Merkle root",
            },
            {
              title: "Light Clients",
              desc: "SPV nodes can verify without full blockchain",
            },
          ].map((benefit, index) => (
            <div
              key={index}
              className="p-4 glass-dark rounded-xl border border-purple-500/20"
            >
              <h5 className="font-bold text-purple-400 mb-2">
                {benefit.title}
              </h5>
              <p className="text-xs text-gray-400">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderConsensusComparison = () => (
    <div className="space-y-6">
      {/* Real-Time Sepolia Network Stats */}
      <div className="glass-card p-6 rounded-2xl border-2 border-green-500/30">
        <h3 className="text-xl font-bold mb-4 text-green-400">
          Live Sepolia Network Stats (PoS)
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-4 rounded-xl"
          >
            <Clock className="w-8 h-8 text-blue-400 mb-2" />
            <p className="text-xs text-gray-400 mb-1">Average Block Time</p>
            <p className="text-2xl font-bold text-white">
              {networkStats.avgBlockTime}s
            </p>
            <p className="text-xs text-gray-500 mt-1">
              From last {recentBlocks.length} blocks
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-dark p-4 rounded-xl"
          >
            <Blocks className="w-8 h-8 text-purple-400 mb-2" />
            <p className="text-xs text-gray-400 mb-1">Total Blocks</p>
            <p className="text-2xl font-bold text-white">
              {networkStats.totalBlocks.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">Current block height</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-dark p-4 rounded-xl"
          >
            <Network className="w-8 h-8 text-green-400 mb-2" />
            <p className="text-xs text-gray-400 mb-1">Avg Gas Used</p>
            <p className="text-2xl font-bold text-white">
              {(networkStats.avgGasUsed / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-500 mt-1">Per block</p>
          </motion.div>
        </div>

        <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
          <p className="text-xs text-gray-400">
            ✅ <strong className="text-green-400">Proof of Stake</strong>{" "}
            running since The Merge (Sep 2022) - 99.95% less energy than PoW
          </p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Consensus Mechanisms: PoW vs PoS
        </h3>
        <p className="text-gray-400 mb-6">
          Graph-based comparison showing Ethereum's transition from Proof of
          Work to Proof of Stake (The Merge - September 2022)
        </p>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-purple-500/30">
                <th className="text-left p-3 text-gray-400">Metric</th>
                <th className="text-left p-3 text-blue-400">
                  Proof of Work (Legacy)
                </th>
                <th className="text-left p-3 text-green-400">
                  Proof of Stake (Current)
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  metric: "Energy Consumption",
                  pow: "~100 TWh/year",
                  pos: "~99.95% reduction",
                  winner: "pos",
                },
                {
                  metric: "Block Time",
                  pow: "~13 seconds",
                  pos: "~12 seconds (slots)",
                  winner: "pos",
                },
                {
                  metric: "Hardware Required",
                  pow: "Mining rigs (ASICs/GPUs)",
                  pos: "32 ETH stake + validator node",
                  winner: "pos",
                },
                {
                  metric: "Attack Cost (51%)",
                  pow: "Control 51% of hash rate",
                  pos: "Acquire 51% of staked ETH",
                  winner: "pos",
                },
                {
                  metric: "Finality",
                  pow: "Probabilistic (~6 blocks)",
                  pos: "2 epochs (~13 minutes)",
                  winner: "pos",
                },
                {
                  metric: "Validator Selection",
                  pow: "Computational puzzle solving",
                  pos: "Random selection based on stake",
                  winner: "pos",
                },
                {
                  metric: "Reward Mechanism",
                  pow: "Block reward + fees",
                  pos: "Staking rewards + fees",
                  winner: "tie",
                },
              ].map((row, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-800 hover:bg-gray-800/30"
                >
                  <td className="p-3 font-semibold text-gray-300">
                    {row.metric}
                  </td>
                  <td
                    className={`p-3 ${
                      row.winner === "pow"
                        ? "text-blue-400 font-bold"
                        : "text-gray-400"
                    }`}
                  >
                    {row.pow}
                  </td>
                  <td
                    className={`p-3 ${
                      row.winner === "pos"
                        ? "text-green-400 font-bold"
                        : "text-gray-400"
                    }`}
                  >
                    {row.pos}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visual Graph */}
        <div className="mt-6 p-6 bg-gray-900/50 rounded-xl">
          <h4 className="text-lg font-bold mb-4 text-center">
            Energy Consumption Comparison
          </h4>
          <div className="flex items-end justify-center gap-8 h-48">
            <div className="flex flex-col items-center gap-2">
              <div className="w-20 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg h-full flex items-end justify-center pb-4">
                <span className="text-xs font-bold transform -rotate-90">
                  100 TWh
                </span>
              </div>
              <p className="text-xs text-blue-400 font-bold">PoW</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-20 bg-gradient-to-t from-green-600 to-green-400 rounded-t-lg h-1 flex items-end justify-center">
                <span className="text-xs font-bold">~0.05 TWh</span>
              </div>
              <p className="text-xs text-green-400 font-bold">PoS</p>
            </div>
          </div>
        </div>

        {/* Current Ethereum Stats */}
        <div className="mt-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-green-400 mb-2">
            ⚡ Current Ethereum (Post-Merge)
          </h5>
          <p className="text-xs text-gray-400">
            Ethereum successfully transitioned to Proof of Stake on September
            15, 2022. The network now uses validators who stake ETH instead of
            miners solving computational puzzles, reducing energy consumption by
            99.95% while maintaining security and decentralization.
          </p>
        </div>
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
          className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
          }}
        />
      </div>

      <div className="container mx-auto relative z-10 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <Blocks className="w-12 h-12 text-purple-400" />
            <h1 className="text-5xl font-black gradient-text">
              Blockchain Fundamentals
            </h1>
          </div>
          <p className="text-xl text-gray-400">
            Understanding blockchain technology with real Ethereum data
          </p>
        </motion.div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          {sections.map((section) => (
            <motion.button
              key={section.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveSection(section.id)}
              className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${
                activeSection === section.id
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg"
                  : "glass-dark text-gray-400 hover:text-white"
              }`}
            >
              <section.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{section.title}</span>
            </motion.button>
          ))}
        </div>

        {/* Content Sections */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeSection === "blocks" && renderBlockStructure()}
            {activeSection === "hashing" && renderHashingDemo()}
            {activeSection === "merkle" && renderMerkleTree()}
            {activeSection === "consensus" && renderConsensusComparison()}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default BlockchainBasics;
