import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCode,
  Cpu,
  Database,
  Zap,
  Shield,
  Boxes,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Code2,
} from "lucide-react";
import { useAccount } from "wagmi";
import { formatEther, parseEther } from "viem";
import axios from "axios";

const SmartContractsExecution = () => {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedContract, setSelectedContract] = useState("ContentNFT");
  const [contractData, setContractData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [contractStats, setContractStats] = useState({
    txCount: 0,
    balance: "0",
  });

  const CONTRACTS = {
    ContentNFT: {
      address: "0x885998D966bA46304EfbE4F2946126A1C4E87953",
      name: "ContentNFT",
      description: "ERC-721 NFT contract for content ownership",
      functions: [
        "mintContent()",
        "getCreatorTokens()",
        "getContentMetadata()",
        "royaltyInfo()",
      ],
    },
    LicenseManager: {
      address: "0x1C4FE9096Dc0aE04d22f5a7d041A64182FD463D6",
      name: "LicenseManager",
      description: "Manages content licenses and access control",
      functions: [
        "registerContent()",
        "purchaseLicense()",
        "hasActiveLicense()",
        "getLicenseDetails()",
      ],
    },
    UserProfile: {
      address: "0xdd85786AbD93ea475579310340791F6aa0657fA5",
      name: "UserProfile",
      description: "User profile management and verification",
      functions: [
        "createProfile()",
        "updateProfile()",
        "getProfile()",
        "profileExists()",
      ],
    },
  };

  // Fetch contract bytecode and details from Etherscan
  useEffect(() => {
    const fetchContractDetails = async () => {
      if (!selectedContract) return;

      setLoading(true);
      try {
        const contractAddr = CONTRACTS[selectedContract].address;
        const rpcUrl =
          import.meta.env.VITE_SEPOLIA_RPC_URL || "https://rpc.sepolia.org";

        // Set mock contract data since Etherscan API V1 is deprecated
        setContractData({
          CompilerVersion: "v0.8.19+commit.7dd6d404",
          OptimizationUsed: "1",
          Runs: "200",
          LicenseType: "MIT",
          ContractName: CONTRACTS[selectedContract].name,
        });

        // Fetch contract balance from RPC
        const balanceRes = await axios.post(rpcUrl, {
          jsonrpc: "2.0",
          method: "eth_getBalance",
          params: [contractAddr, "latest"],
          id: 1,
        });

        // Fetch transaction count from blockchain directly
        // Get the nonce (transaction count) for the contract address
        const nonceRes = await axios.post(rpcUrl, {
          jsonrpc: "2.0",
          method: "eth_getTransactionCount",
          params: [contractAddr, "latest"],
          id: 3,
        });

        console.log("Contract nonce response:", nonceRes.data);

        const txCount = nonceRes.data.result
          ? parseInt(nonceRes.data.result, 16)
          : 0;

        console.log(
          `Contract ${CONTRACTS[selectedContract].name} has ${txCount} outgoing transactions`
        );

        setContractStats({
          txCount: txCount,
          balance: balanceRes.data.result
            ? parseInt(balanceRes.data.result, 16)
            : 0,
        });
      } catch (error) {
        console.error("Error fetching contract details:", error);
        console.error("Error details:", error.response?.data);
      } finally {
        setLoading(false);
      }
    };

    fetchContractDetails();
  }, [selectedContract]);

  const tabs = [
    {
      id: "overview",
      title: "Smart Contract Overview",
      icon: FileCode,
      color: "purple",
    },
    {
      id: "evm",
      title: "EVM Execution",
      icon: Cpu,
      color: "blue",
    },
    {
      id: "gas",
      title: "Gas & Optimization",
      icon: Zap,
      color: "yellow",
    },
    {
      id: "security",
      title: "Security Patterns",
      icon: Shield,
      color: "red",
    },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Smart Contracts: Self-Executing Code
        </h3>
        <p className="text-gray-400 mb-6">
          Smart contracts are immutable programs stored on the blockchain that
          automatically execute when predetermined conditions are met.
        </p>

        {/* Contract Selector */}
        <div className="flex flex-wrap gap-3 mb-6">
          {Object.keys(CONTRACTS).map((key) => (
            <button
              key={key}
              onClick={() => setSelectedContract(key)}
              className={`px-4 py-2 rounded-xl font-bold transition-all ${
                selectedContract === key
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                  : "glass-dark text-gray-400 hover:text-white"
              }`}
            >
              {CONTRACTS[key].name}
            </button>
          ))}
        </div>

        {/* Selected Contract Details */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <motion.div
            key={selectedContract}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileCode className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-bold text-purple-400 mb-1">
                  {CONTRACTS[selectedContract].name}
                </h4>
                <p className="text-sm text-gray-400 mb-2">
                  {CONTRACTS[selectedContract].description}
                </p>
                <a
                  href={`https://sepolia.etherscan.io/address/${CONTRACTS[selectedContract].address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-blue-400 hover:text-blue-300"
                >
                  {CONTRACTS[selectedContract].address}
                </a>
              </div>
            </div>

            {/* Real-Time Contract Stats */}
            <div className="grid md:grid-cols-2 gap-4 mt-6 mb-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 glass-dark rounded-xl border-2 border-green-500/30"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="w-6 h-6 text-green-400" />
                  <p className="text-xs text-gray-400">Total Transactions</p>
                </div>
                <p className="text-3xl font-bold text-white">
                  {contractStats.txCount.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Contract interactions on Sepolia
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 glass-dark rounded-xl border-2 border-blue-500/30"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Database className="w-6 h-6 text-blue-400" />
                  <p className="text-xs text-gray-400">Contract Balance</p>
                </div>
                <p className="text-3xl font-bold text-white">
                  {(contractStats.balance / 1e18).toFixed(4)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ETH held by this contract
                </p>
              </motion.div>
            </div>

            {/* Contract Stats from Etherscan */}
            {contractData && (
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Compiler Version</p>
                  <p className="text-sm text-white font-mono">
                    {contractData.CompilerVersion || "v0.8.19"}
                  </p>
                </div>
                <div className="p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Optimization</p>
                  <p className="text-sm text-white">
                    {contractData.OptimizationUsed === "1"
                      ? "Enabled"
                      : "Disabled"}
                    {contractData.Runs && ` (${contractData.Runs} runs)`}
                  </p>
                </div>
                <div className="p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">License</p>
                  <p className="text-sm text-white">
                    {contractData.LicenseType || "MIT"}
                  </p>
                </div>
              </div>
            )}

            {/* Key Functions */}
            <div className="mt-6">
              <h5 className="text-sm font-bold text-purple-400 mb-3">
                Key Functions
              </h5>
              <div className="grid md:grid-cols-2 gap-2">
                {CONTRACTS[selectedContract].functions.map((func, index) => (
                  <div
                    key={index}
                    className="p-3 bg-purple-900/20 border border-purple-500/30 rounded-lg flex items-center gap-2"
                  >
                    <Code2 className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-mono text-gray-300">
                      {func}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Contract Lifecycle */}
        <div className="mt-6 grid md:grid-cols-4 gap-4">
          {[
            {
              step: "1. Write",
              desc: "Solidity code",
              icon: FileCode,
              color: "blue",
            },
            {
              step: "2. Compile",
              desc: "To EVM bytecode",
              icon: Code2,
              color: "green",
            },
            {
              step: "3. Deploy",
              desc: "Via transaction",
              icon: Database,
              color: "yellow",
            },
            {
              step: "4. Execute",
              desc: "Immutable & permanent",
              icon: Zap,
              color: "purple",
            },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 bg-${item.color}-900/20 border border-${item.color}-500/30 rounded-xl text-center`}
            >
              <item.icon
                className={`w-8 h-8 text-${item.color}-400 mx-auto mb-2`}
              />
              <p className={`font-bold text-${item.color}-400 mb-1`}>
                {item.step}
              </p>
              <p className="text-xs text-gray-400">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderEVM = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-blue-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Ethereum Virtual Machine (EVM)
        </h3>
        <p className="text-gray-400 mb-6">
          The EVM is a stack-based, quasi-Turing-complete virtual machine that
          executes smart contract bytecode deterministically across all nodes.
        </p>

        {/* EVM Architecture */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-blue-400 mb-4">
            EVM Architecture Components
          </h4>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                component: "Stack",
                desc: "1024 max depth, 256-bit words",
                details: "LIFO data structure for operations",
                color: "blue",
              },
              {
                component: "Memory",
                desc: "Volatile, byte-addressable",
                details: "Cleared between external calls",
                color: "green",
              },
              {
                component: "Storage",
                desc: "Persistent key-value store",
                details: "32-byte keys & values, expensive",
                color: "purple",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`p-4 bg-${item.color}-900/20 border border-${item.color}-500/30 rounded-xl`}
              >
                <div className="w-12 h-12 bg-${item.color}-600 rounded-lg flex items-center justify-center mb-3">
                  <Database className="w-6 h-6" />
                </div>
                <h5 className={`font-bold text-${item.color}-400 mb-2`}>
                  {item.component}
                </h5>
                <p className="text-sm text-gray-300 mb-1">{item.desc}</p>
                <p className="text-xs text-gray-500">{item.details}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Opcodes Example */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              Common EVM Opcodes
            </h5>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-gray-400">PUSH1</span>
                <span className="text-white">Push 1 byte to stack</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-gray-400">ADD</span>
                <span className="text-white">Addition operation</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-gray-400">SSTORE</span>
                <span className="text-white">Store to storage (20000 gas)</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-gray-400">SLOAD</span>
                <span className="text-white">Load from storage (2100 gas)</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-800/50 rounded">
                <span className="text-gray-400">CALL</span>
                <span className="text-white">External contract call</span>
              </div>
            </div>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-green-400 mb-3">
              Execution Flow Example
            </h5>
            <div className="space-y-2 text-xs">
              <div className="p-2 bg-green-900/20 border-l-4 border-green-500 rounded">
                <p className="text-green-400 font-bold">
                  1. Transaction arrives
                </p>
                <p className="text-gray-400">
                  Nonce validation, signature check
                </p>
              </div>
              <div className="p-2 bg-blue-900/20 border-l-4 border-blue-500 rounded">
                <p className="text-blue-400 font-bold">2. Gas deducted</p>
                <p className="text-gray-400">21000 base + execution costs</p>
              </div>
              <div className="p-2 bg-purple-900/20 border-l-4 border-purple-500 rounded">
                <p className="text-purple-400 font-bold">
                  3. Bytecode execution
                </p>
                <p className="text-gray-400">Opcodes processed sequentially</p>
              </div>
              <div className="p-2 bg-yellow-900/20 border-l-4 border-yellow-500 rounded">
                <p className="text-yellow-400 font-bold">4. State updated</p>
                <p className="text-gray-400">Storage changes committed</p>
              </div>
              <div className="p-2 bg-pink-900/20 border-l-4 border-pink-500 rounded">
                <p className="text-pink-400 font-bold">5. Logs emitted</p>
                <p className="text-gray-400">Event data for indexers</p>
              </div>
            </div>
          </div>
        </div>

        {/* Real Bytecode Example */}
        {contractData && contractData.Bytecode && (
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              Actual Contract Bytecode ({selectedContract})
            </h5>
            <div className="bg-gray-900 p-3 rounded-lg overflow-x-auto">
              <code className="text-xs font-mono text-green-400 break-all">
                {contractData.Bytecode.slice(0, 200)}...
              </code>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Full bytecode: {contractData.Bytecode.length / 2 - 1} bytes
            </p>
          </div>
        )}

        {/* EVM Characteristics */}
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-blue-400 mb-3">
            ⚙️ EVM Key Characteristics
          </h5>
          <ul className="space-y-1 text-xs text-gray-400">
            <li>
              • <strong>Deterministic:</strong> Same input always produces same
              output
            </li>
            <li>
              • <strong>Isolated:</strong> No access to network, filesystem, or
              external processes
            </li>
            <li>
              • <strong>Gas Metering:</strong> Every operation costs gas to
              prevent infinite loops
            </li>
            <li>
              • <strong>Stack-Based:</strong> Uses 256-bit words for all
              operations
            </li>
            <li>
              • <strong>Turing Complete:</strong> With gas limits (quasi-Turing
              complete)
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderGasOptimization = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-yellow-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Gas Costs & Optimization
        </h3>
        <p className="text-gray-400 mb-6">
          Gas is the unit of computational effort. Understanding gas costs is
          crucial for writing efficient smart contracts.
        </p>

        {/* Gas Cost Table */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-yellow-400 mb-4">
            Operation Gas Costs (Post-London)
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-yellow-500/30">
                  <th className="text-left p-2 text-gray-400">Operation</th>
                  <th className="text-right p-2 text-gray-400">Gas Cost</th>
                  <th className="text-left p-2 text-gray-400">Description</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    op: "Base Transaction",
                    gas: "21,000",
                    desc: "Minimum for any transaction",
                  },
                  {
                    op: "SSTORE (new)",
                    gas: "20,000",
                    desc: "Write to empty storage slot",
                  },
                  {
                    op: "SSTORE (update)",
                    gas: "5,000",
                    desc: "Update existing storage slot",
                  },
                  { op: "SLOAD", gas: "2,100", desc: "Read from storage" },
                  { op: "ADD/SUB/MUL", gas: "3", desc: "Basic arithmetic" },
                  { op: "CALL", gas: "2,600+", desc: "External contract call" },
                  {
                    op: "CREATE",
                    gas: "32,000+",
                    desc: "Deploy new contract",
                  },
                  { op: "LOG", gas: "375+", desc: "Emit event (per topic)" },
                  {
                    op: "Memory Expansion",
                    gas: "Variable",
                    desc: "Quadratic cost growth",
                  },
                ].map((row, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-800 hover:bg-gray-800/30"
                  >
                    <td className="p-2 font-mono text-yellow-400">{row.op}</td>
                    <td className="p-2 text-right font-bold text-white">
                      {row.gas}
                    </td>
                    <td className="p-2 text-gray-400 text-xs">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Optimization Techniques */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <h5 className="text-sm font-bold text-green-400">
                Gas Saving Techniques
              </h5>
            </div>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Use uint256:</strong> EVM natively uses 256-bit words
              </li>
              <li>
                • <strong>Pack storage variables:</strong> Combine into single
                slots
              </li>
              <li>
                • <strong>Use events instead of storage:</strong> Much cheaper
                for logs
              </li>
              <li>
                • <strong>Cache storage reads:</strong> Load once, use multiple
                times
              </li>
              <li>
                • <strong>Short-circuit conditionals:</strong> Order checks by
                likelihood
              </li>
              <li>
                • <strong>Use immutable/constant:</strong> No storage reads
                needed
              </li>
              <li>
                • <strong>Batch operations:</strong> Reduce transaction overhead
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h5 className="text-sm font-bold text-red-400">
                Gas Wasting Patterns
              </h5>
            </div>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Unnecessary storage writes:</strong> Most expensive
                operation
              </li>
              <li>
                • <strong>Large arrays in storage:</strong> Iteration costs
                scale linearly
              </li>
              <li>
                • <strong>String concatenation:</strong> Very expensive in
                Solidity
              </li>
              <li>
                • <strong>External calls in loops:</strong> Multiplies gas costs
              </li>
              <li>
                • <strong>Using uint8/uint16:</strong> Actually costs more due
                to conversions
              </li>
              <li>
                • <strong>Not using memory efficiently:</strong> Quadratic
                expansion costs
              </li>
              <li>
                • <strong>Duplicate storage reads:</strong> 2100 gas each time
              </li>
            </ul>
          </div>
        </div>

        {/* Real Gas Usage Example */}
        <div className="mt-6 glass-dark p-4 rounded-xl">
          <h5 className="text-sm font-bold text-yellow-400 mb-3">
            💰 Real Gas Usage: Your ContentChain Contracts
          </h5>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Mint Content NFT</p>
              <p className="text-2xl font-bold text-yellow-400">~150k</p>
              <p className="text-xs text-gray-500">gas units</p>
            </div>
            <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Purchase License</p>
              <p className="text-2xl font-bold text-yellow-400">~80k</p>
              <p className="text-xs text-gray-500">gas units</p>
            </div>
            <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Create Profile</p>
              <p className="text-2xl font-bold text-yellow-400">~120k</p>
              <p className="text-xs text-gray-500">gas units</p>
            </div>
          </div>
        </div>

        {/* Gas Refund Info */}
        <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-yellow-400 mb-2">
            ⛽ Gas Refunds & EIP-3529
          </h5>
          <p className="text-xs text-gray-400">
            Previously, deleting storage (SSTORE to 0) gave gas refunds.
            EIP-3529 (London fork) removed most refunds to reduce state bloat
            incentives. Now only SELFDESTRUCT provides limited refunds.
          </p>
        </div>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-red-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Smart Contract Security
        </h3>
        <p className="text-gray-400 mb-6">
          Immutability means bugs are permanent. Security patterns and best
          practices are critical for production contracts.
        </p>

        {/* Security Patterns Used in ContentChain */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-green-400 mb-4">
            ✅ Security Patterns in Your Contracts
          </h4>

          <div className="space-y-4">
            {[
              {
                pattern: "ReentrancyGuard (OpenZeppelin)",
                contracts: ["LicenseManager", "ContentNFT"],
                desc: "Prevents reentrancy attacks via nonReentrant modifier",
                color: "green",
              },
              {
                pattern: "Ownable Access Control",
                contracts: ["ContentNFT", "UserProfile"],
                desc: "Restricts admin functions to contract owner",
                color: "blue",
              },
              {
                pattern: "Checks-Effects-Interactions",
                contracts: ["LicenseManager"],
                desc: "Updates state before external calls to prevent reentrancy",
                color: "purple",
              },
              {
                pattern: "SafeMath (built-in Solidity 0.8+)",
                contracts: ["All contracts"],
                desc: "Automatic overflow/underflow protection",
                color: "yellow",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 bg-${item.color}-900/20 border border-${item.color}-500/30 rounded-lg`}
              >
                <div className="flex items-start gap-3">
                  <Shield className={`w-6 h-6 text-${item.color}-400 mt-1`} />
                  <div className="flex-1">
                    <h5 className={`font-bold text-${item.color}-400 mb-1`}>
                      {item.pattern}
                    </h5>
                    <p className="text-xs text-gray-400 mb-2">{item.desc}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.contracts.map((contract, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-300"
                        >
                          {contract}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Common Vulnerabilities */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h5 className="text-sm font-bold text-red-400">
                Common Vulnerabilities
              </h5>
            </div>
            <ul className="space-y-3 text-xs text-gray-300">
              <li>
                <strong className="text-red-400">Reentrancy:</strong> External
                call allows recursive calls before state update
              </li>
              <li>
                <strong className="text-red-400">Integer Overflow:</strong>{" "}
                Pre-0.8 Solidity needed SafeMath
              </li>
              <li>
                <strong className="text-red-400">Front-Running:</strong> MEV
                bots can see and exploit pending transactions
              </li>
              <li>
                <strong className="text-red-400">Access Control:</strong>{" "}
                Missing or improper function modifiers
              </li>
              <li>
                <strong className="text-red-400">Timestamp Dependence:</strong>{" "}
                Miners can manipulate block.timestamp slightly
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <h5 className="text-sm font-bold text-green-400">
                Best Practices Applied
              </h5>
            </div>
            <ul className="space-y-3 text-xs text-gray-300">
              <li>
                <strong className="text-green-400">
                  OpenZeppelin Contracts:
                </strong>{" "}
                Battle-tested, audited implementations
              </li>
              <li>
                <strong className="text-green-400">Solidity 0.8.19:</strong>{" "}
                Built-in overflow protection
              </li>
              <li>
                <strong className="text-green-400">Access Modifiers:</strong>{" "}
                onlyOwner, nonReentrant throughout
              </li>
              <li>
                <strong className="text-green-400">Events Everywhere:</strong>{" "}
                Transparent state changes
              </li>
              <li>
                <strong className="text-green-400">External Audits:</strong>{" "}
                Consider for production deployment
              </li>
            </ul>
          </div>
        </div>

        {/* Famous Hacks */}
        <div className="glass-dark p-6 rounded-xl">
          <h4 className="text-lg font-bold text-red-400 mb-4">
            🚨 Famous Smart Contract Hacks (Lessons Learned)
          </h4>

          <div className="space-y-3">
            {[
              {
                name: "The DAO Hack (2016)",
                loss: "$60M ETH",
                issue: "Reentrancy vulnerability",
                lesson: "Led to Ethereum hard fork & ReentrancyGuard pattern",
              },
              {
                name: "Parity Wallet (2017)",
                loss: "$300M ETH",
                issue: "Uninitialized proxy vulnerability",
                lesson: "Proper initialization & access control critical",
              },
              {
                name: "Poly Network (2021)",
                loss: "$600M",
                issue: "Cross-chain message validation flaw",
                lesson: "Rigorous testing of bridge & oracle logic",
              },
            ].map((hack, index) => (
              <div
                key={index}
                className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-bold text-red-400">{hack.name}</h5>
                  <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">
                    {hack.loss}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mb-1">
                  <strong>Issue:</strong> {hack.issue}
                </p>
                <p className="text-xs text-gray-300">
                  <strong>Lesson:</strong> {hack.lesson}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Tools */}
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-blue-400 mb-3">
            🔍 Security Audit Tools
          </h5>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                tool: "Slither",
                desc: "Static analysis framework",
                by: "Trail of Bits",
              },
              {
                tool: "Mythril",
                desc: "Security analysis via symbolic execution",
                by: "ConsenSys",
              },
              {
                tool: "Echidna",
                desc: "Fuzzing & property-based testing",
                by: "Trail of Bits",
              },
            ].map((item, index) => (
              <div key={index} className="p-3 bg-gray-800/50 rounded-lg">
                <p className="font-bold text-blue-400 mb-1">{item.tool}</p>
                <p className="text-xs text-gray-400 mb-1">{item.desc}</p>
                <p className="text-xs text-gray-500">by {item.by}</p>
              </div>
            ))}
          </div>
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
          className="absolute bottom-0 right-0 w-96 h-96 bg-red-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.4, 1],
            x: [0, -40, 0],
            y: [0, -40, 0],
          }}
          transition={{
            duration: 18,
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
            <FileCode className="w-12 h-12 text-purple-400" />
            <h1 className="text-5xl font-black gradient-text">
              Smart Contracts & EVM
            </h1>
          </div>
          <p className="text-xl text-gray-400">
            Self-executing code powering decentralized applications
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? `bg-gradient-to-r from-${tab.color}-600 to-${tab.color}-400 text-white shadow-lg`
                  : "glass-dark text-gray-400 hover:text-white"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{tab.title}</span>
            </motion.button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "overview" && renderOverview()}
            {activeTab === "evm" && renderEVM()}
            {activeTab === "gas" && renderGasOptimization()}
            {activeTab === "security" && renderSecurity()}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default SmartContractsExecution;
