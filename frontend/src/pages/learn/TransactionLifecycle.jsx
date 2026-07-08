import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  Send,
  Lock,
  Network,
  Clock,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  FileSignature,
  Radio,
} from "lucide-react";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { parseEther, formatEther } from "viem";
import axios from "axios";

const TransactionLifecycle = () => {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const [currentStep, setCurrentStep] = useState(0);
  const [recentTx, setRecentTx] = useState(null);
  const [txDetails, setTxDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentGasPrice, setCurrentGasPrice] = useState(null);

  const CONTRACT_ADDRESSES = {
    ContentNFT: "0x885998D966bA46304EfbE4F2946126A1C4E87953",
    LicenseManager: "0x1C4FE9096Dc0aE04d22f5a7d041A64182FD463D6",
    UserProfile: "0xdd85786AbD93ea475579310340791F6aa0657fA5",
  };

  // Fetch user's recent transaction from Etherscan
  useEffect(() => {
    const fetchRecentTransaction = async () => {
      if (!address) return;

      setLoading(true);
      try {
        const apiKey =
          import.meta.env.VITE_ETHERSCAN_API_KEY || "YourApiKeyToken";
        const response = await axios.get(
          `https://api-sepolia.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=1&sort=desc&apikey=${apiKey}`
        );

        console.log("Transaction API response:", response.data);

        if (
          response.data.result &&
          Array.isArray(response.data.result) &&
          response.data.result.length > 0
        ) {
          const tx = response.data.result[0];
          setRecentTx(tx);

          // Fetch transaction receipt for more details
          try {
            const receipt = await publicClient.getTransactionReceipt({
              hash: tx.hash,
            });
            setTxDetails(receipt);
          } catch (receiptError) {
            console.warn("Could not fetch transaction receipt:", receiptError);
          }
        } else {
          console.warn("No transactions found for address:", address);
        }
      } catch (error) {
        console.error("Error fetching transaction:", error);
        console.error("Error details:", error.response?.data);
      } finally {
        setLoading(false);
      }
    };

    if (isConnected && address) {
      fetchRecentTransaction();
    }
  }, [address, isConnected, publicClient]);

  // Fetch current gas price from network
  useEffect(() => {
    const fetchGasPrice = async () => {
      try {
        const rpcUrl =
          import.meta.env.VITE_SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
        const response = await axios.post(rpcUrl, {
          jsonrpc: "2.0",
          method: "eth_gasPrice",
          params: [],
          id: 1,
        });

        if (response.data.result) {
          const gasPriceWei = parseInt(response.data.result, 16);
          const gasPriceGwei = gasPriceWei / 1e9;
          setCurrentGasPrice(gasPriceGwei);
        }
      } catch (error) {
        console.error("Error fetching gas price:", error);
      }
    };

    fetchGasPrice();
    // Update gas price every 30 seconds
    const interval = setInterval(fetchGasPrice, 30000);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    {
      id: 0,
      title: "Wallet Creation & Key Generation",
      icon: Wallet,
      color: "purple",
      description: "ECDSA key pair generation using secp256k1 elliptic curve",
    },
    {
      id: 1,
      title: "Transaction Creation & Signing",
      icon: FileSignature,
      color: "blue",
      description: "Transaction data structure with ECDSA signature (v, r, s)",
    },
    {
      id: 2,
      title: "Broadcasting to P2P Network",
      icon: Radio,
      color: "green",
      description: "Gossip protocol via devp2p for transaction propagation",
    },
    {
      id: 3,
      title: "Mempool & Validation",
      icon: Clock,
      color: "yellow",
      description: "Transaction pool with gas price priority ordering",
    },
    {
      id: 4,
      title: "Block Inclusion",
      icon: CheckCircle2,
      color: "pink",
      description: "Validator selection and block proposal via Proof of Stake",
    },
  ];

  const renderWalletCreation = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Wallet & Key Generation
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum wallets use ECDSA (Elliptic Curve Digital Signature
          Algorithm) with the secp256k1 curve to generate cryptographic key
          pairs.
        </p>

        {/* Current Wallet Display */}
        {isConnected && address && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl mb-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400">Your Connected Wallet</p>
                <p className="font-bold text-purple-400">
                  MetaMask / WalletConnect
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">
                  Public Address (Keccak-256 hash of public key)
                </p>
                <p className="text-sm text-green-400 font-mono break-all bg-gray-900/50 p-3 rounded-lg">
                  {address}
                </p>
              </div>
              <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                <p className="text-xs text-yellow-400">
                  🔒 <strong>Private Key:</strong> Never shared! Stored securely
                  in your wallet. Used to sign transactions.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Key Generation Process */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              step: "1. Private Key",
              desc: "256-bit random number",
              example: "0x1a2b3c...(64 hex chars)",
              color: "red",
            },
            {
              step: "2. Public Key",
              desc: "Derived via secp256k1",
              example: "04 + x-coord + y-coord",
              color: "blue",
            },
            {
              step: "3. Address",
              desc: "Keccak-256 hash (last 20 bytes)",
              example: "0x" + address?.slice(2, 10) + "...",
              color: "green",
            },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.2 }}
              className={`p-4 bg-${item.color}-900/20 border border-${item.color}-500/30 rounded-xl`}
            >
              <div className="text-2xl font-bold text-${item.color}-400 mb-2">
                {item.step}
              </div>
              <p className="text-sm text-gray-300 mb-2">{item.desc}</p>
              <p className="text-xs font-mono text-${item.color}-400">
                {item.example}
              </p>
            </motion.div>
          ))}
        </div>

        {/* ECDSA Algorithm Info */}
        <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-purple-400 mb-2">
            🔐 ECDSA & secp256k1
          </h5>
          <p className="text-xs text-gray-400 mb-2">
            Ethereum uses the same elliptic curve as Bitcoin. The curve equation
            is:
          </p>
          <p className="text-center text-sm text-purple-400 font-mono bg-gray-900/50 p-2 rounded">
            y² = x³ + 7 (over finite field)
          </p>
          <p className="text-xs text-gray-400 mt-2">
            This provides 128-bit security level, making brute-force attacks
            computationally infeasible.
          </p>
        </div>
      </div>
    </div>
  );

  const renderTransactionSigning = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-blue-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Transaction Structure & Digital Signatures
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum transactions contain multiple fields and are secured with
          ECDSA signatures (v, r, s components).
        </p>

        {/* Real Transaction Example */}
        {recentTx && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl mb-6"
          >
            <h4 className="text-lg font-bold text-blue-400 mb-4">
              Your Recent Transaction on Sepolia
            </h4>

            <div className="space-y-3">
              {[
                { label: "Transaction Hash", value: recentTx.hash, mono: true },
                {
                  label: "From (Your Address)",
                  value: recentTx.from,
                  mono: true,
                },
                {
                  label: "To (Contract/Address)",
                  value: recentTx.to,
                  mono: true,
                },
                {
                  label: "Value",
                  value: `${formatEther(BigInt(recentTx.value))} ETH`,
                },
                {
                  label: "Gas Price",
                  value: `${(parseInt(recentTx.gasPrice) / 1e9).toFixed(
                    2
                  )} Gwei`,
                },
                { label: "Gas Used", value: recentTx.gasUsed },
                { label: "Nonce", value: recentTx.nonce },
                { label: "Block Number", value: recentTx.blockNumber },
                {
                  label: "Timestamp",
                  value: new Date(
                    parseInt(recentTx.timeStamp) * 1000
                  ).toLocaleString(),
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-800/50 rounded-lg"
                >
                  <span className="text-gray-400 text-xs mb-1 sm:mb-0">
                    {item.label}
                  </span>
                  <span
                    className={`text-white text-xs ${
                      item.mono ? "font-mono break-all" : "font-semibold"
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <a
              href={`https://sepolia.etherscan.io/tx/${recentTx.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 w-full btn-primary flex items-center justify-center gap-2"
            >
              View Full Details on Etherscan
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>
        )}

        {/* Transaction Structure */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              Transaction Fields (EIP-1559)
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>nonce:</strong> Transaction counter from sender
              </li>
              <li>
                • <strong>maxPriorityFeePerGas:</strong> Tip to validator
              </li>
              <li>
                • <strong>maxFeePerGas:</strong> Max gas price willing to pay
              </li>
              <li>
                • <strong>gasLimit:</strong> Max gas units for execution
              </li>
              <li>
                • <strong>to:</strong> Recipient address (or null for contract
                creation)
              </li>
              <li>
                • <strong>value:</strong> Amount of ETH to transfer (in wei)
              </li>
              <li>
                • <strong>data:</strong> Contract function call or deployment
                bytecode
              </li>
              <li>
                • <strong>chainId:</strong> Network identifier (11155111 for
                Sepolia)
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-green-400 mb-3">
              ECDSA Signature Components
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>v:</strong> Recovery identifier (27 or 28, adjusted
                for chainId)
              </li>
              <li>
                • <strong>r:</strong> First 32 bytes of signature
              </li>
              <li>
                • <strong>s:</strong> Second 32 bytes of signature
              </li>
            </ul>
            <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
              <p className="text-xs text-green-400">
                The signature proves that the transaction was authorized by the
                holder of the private key, without revealing the key itself.
              </p>
            </div>
          </div>
        </div>

        {/* Signature Verification Process */}
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-blue-400 mb-2">
            🔏 Signature Verification Formula
          </h5>
          <div className="space-y-2 text-xs text-gray-400">
            <p>
              1. <strong>Hash Transaction:</strong> Keccak-256(RLP(transaction
              data))
            </p>
            <p>
              2. <strong>Recover Public Key:</strong> ecrecover(hash, v, r, s)
            </p>
            <p>
              3. <strong>Derive Address:</strong> Keccak-256(publicKey)[12:32]
            </p>
            <p>
              4. <strong>Verify:</strong> Recovered address == transaction
              "from" field
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBroadcasting = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-green-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          P2P Network Broadcasting
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum uses devp2p protocol with gossip-based propagation to
          broadcast transactions across the network.
        </p>

        {/* Network Visualization */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-green-400 mb-4 text-center">
            Transaction Propagation Pattern
          </h4>

          <div className="flex flex-col items-center space-y-6">
            {/* Your Node */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="relative"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <Wallet className="w-10 h-10" />
              </div>
              <p className="text-xs text-center mt-2 text-green-400 font-bold">
                Your Node
              </p>
            </motion.div>

            {/* Connected Peers */}
            <div className="flex gap-8">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 * i }}
                  className="relative"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                    <Network className="w-8 h-8" />
                  </div>
                  <p className="text-xs text-center mt-1 text-gray-400">
                    Peer {i}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Network Layer */}
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4 + 0.1 * i }}
                  className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center"
                >
                  <Network className="w-6 h-6 text-gray-400" />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-gray-400">
            Transaction propagates exponentially across the network in seconds
          </div>
        </div>

        {/* Protocol Details */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-green-400 mb-3">
              devp2p Protocol Stack
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>RLPx:</strong> Encrypted transport layer
              </li>
              <li>
                • <strong>Discovery Protocol:</strong> Node discovery via UDP
              </li>
              <li>
                • <strong>eth/68:</strong> Ethereum wire protocol
              </li>
              <li>
                • <strong>Gossip:</strong> Transaction & block propagation
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              Broadcasting Steps
            </h5>
            <ol className="space-y-2 text-xs text-gray-300">
              <li>1. Connect to peers (default: 25-50 peers)</li>
              <li>2. Send NewPooledTransactionHashes message</li>
              <li>3. Peers request full transaction if needed</li>
              <li>4. Each peer propagates to their peers</li>
              <li>5. Reaches ~90% of network in 2-3 seconds</li>
            </ol>
          </div>
        </div>

        {/* Network Stats */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            { label: "Network Nodes", value: "~6,000+", color: "purple" },
            { label: "Avg Propagation", value: "2-3 sec", color: "green" },
            { label: "P2P Protocol", value: "devp2p", color: "blue" },
          ].map((stat, index) => (
            <div
              key={index}
              className={`p-4 bg-${stat.color}-900/20 border border-${stat.color}-500/30 rounded-xl text-center`}
            >
              <p className={`text-2xl font-bold text-${stat.color}-400`}>
                {stat.value}
              </p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderMempool = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-yellow-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Mempool & Transaction Validation
        </h3>
        <p className="text-gray-400 mb-6">
          The mempool (memory pool) stores pending transactions waiting to be
          included in blocks. Validators prioritize by gas price.
        </p>

        {/* Mempool Visualization */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-yellow-400 mb-4">
            Mempool Priority Queue
          </h4>

          <div className="space-y-3">
            {[
              { priority: "High", gas: "150 Gwei", txs: 245, color: "red" },
              { priority: "Medium", gas: "50 Gwei", txs: 892, color: "yellow" },
              { priority: "Low", gas: "10 Gwei", txs: 1523, color: "green" },
            ].map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`p-4 bg-${tier.color}-900/20 border border-${tier.color}-500/30 rounded-lg`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className={`w-6 h-6 text-${tier.color}-400`} />
                    <div>
                      <p className={`font-bold text-${tier.color}-400`}>
                        {tier.priority} Priority
                      </p>
                      <p className="text-xs text-gray-400">
                        Base Fee + {tier.gas} tip
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">{tier.txs}</p>
                    <p className="text-xs text-gray-400">transactions</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Validation Checks */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-yellow-400 mb-3">
              Validation Checks
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong>Signature:</strong> Valid ECDSA signature
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong>Nonce:</strong> Correct sequence number
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong>Balance:</strong> Sufficient ETH for value + gas
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong>Gas Limit:</strong> Within block gas limit
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                <span>
                  <strong>Format:</strong> Proper RLP encoding
                </span>
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-red-400 mb-3">
              Rejection Reasons
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                <span>
                  <strong>Invalid Signature:</strong> Tx dropped immediately
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                <span>
                  <strong>Insufficient Balance:</strong> Cannot execute
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                <span>
                  <strong>Nonce Gap:</strong> Must wait for previous tx
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                <span>
                  <strong>Gas Price Too Low:</strong> May be dropped during
                  congestion
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                <span>
                  <strong>Duplicate:</strong> Already in mempool/executed
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Real-Time Gas Price */}
        {currentGasPrice && (
          <div className="mt-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-sm font-bold text-green-400">
                🔥 Current Sepolia Gas Price
              </h5>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-2 h-2 bg-green-400 rounded-full"
              />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">
                {currentGasPrice.toFixed(2)}
              </span>
              <span className="text-gray-400">Gwei</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              ≈ ${(currentGasPrice * 0.000001 * 2000).toFixed(6)} per gas unit
              (at $2000/ETH)
            </p>
          </div>
        )}

        {/* EIP-1559 Explanation */}
        <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-yellow-400 mb-2">
            ⚡ EIP-1559 Gas Mechanism
          </h5>
          <p className="text-xs text-gray-400 mb-2">
            <strong>Total Fee = (Base Fee + Priority Fee) × Gas Used</strong>
          </p>
          <ul className="space-y-1 text-xs text-gray-400">
            <li>
              • <strong>Base Fee:</strong> Algorithmically adjusted per block
              (burned 🔥)
            </li>
            <li>
              • <strong>Priority Fee:</strong> Tip to validator (kept by
              validator)
            </li>
            <li>
              • <strong>Max Fee:</strong> Cap on total willing to pay
            </li>
          </ul>
          {currentGasPrice && (
            <div className="mt-3 pt-3 border-t border-yellow-500/30">
              <p className="text-xs text-gray-400">
                <strong className="text-yellow-400">Example:</strong> Sending
                ETH uses ~21,000 gas
                <br />
                Cost: {currentGasPrice.toFixed(2)} Gwei × 21,000 ≈{" "}
                <strong className="text-white">
                  {((currentGasPrice * 21000) / 1e9).toFixed(6)} ETH
                </strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderBlockInclusion = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-pink-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Block Inclusion & Finality
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum PoS validators propose blocks every 12 seconds (slot). Your
          transaction gets included based on gas priority.
        </p>

        {/* Transaction Status */}
        {recentTx && txDetails && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl mb-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-400" />
              <div>
                <p className="text-lg font-bold text-green-400">
                  Transaction Confirmed
                </p>
                <p className="text-sm text-gray-400">
                  Included in Block #{recentTx.blockNumber}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Confirmations:</span>
                  <span className="text-white font-bold">
                    {recentTx.confirmations || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Gas Used:</span>
                  <span className="text-white font-bold">
                    {recentTx.gasUsed}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Effective Gas Price:</span>
                  <span className="text-white font-bold">
                    {(parseInt(recentTx.gasPrice) / 1e9).toFixed(2)} Gwei
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Status:</span>
                  <span className="text-green-400 font-bold">
                    {recentTx.txreceipt_status === "1" ? "Success" : "Failed"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Transaction Fee:</span>
                  <span className="text-white font-bold">
                    {(
                      (parseInt(recentTx.gasUsed) *
                        parseInt(recentTx.gasPrice)) /
                      1e18
                    ).toFixed(6)}{" "}
                    ETH
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PoS Block Production */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-pink-400 mb-3">
              Proof of Stake Block Production
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Epoch:</strong> 32 slots (~6.4 minutes)
              </li>
              <li>
                • <strong>Slot:</strong> 12 seconds (block opportunity)
              </li>
              <li>
                • <strong>Validator Selection:</strong> Pseudo-random via RANDAO
              </li>
              <li>
                • <strong>Attestations:</strong> Validators vote on head block
              </li>
              <li>
                • <strong>Finality:</strong> 2 epochs (~13 minutes)
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-purple-400 mb-3">
              Transaction Selection Criteria
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Priority Fee:</strong> Higher tips get priority
              </li>
              <li>
                • <strong>MEV Opportunities:</strong> Maximal Extractable Value
              </li>
              <li>
                • <strong>Gas Limit:</strong> Block has 30M gas limit target
              </li>
              <li>
                • <strong>Nonce Ordering:</strong> Must respect account nonce
              </li>
              <li>
                • <strong>Block Builder:</strong> Often outsourced via MEV-Boost
              </li>
            </ul>
          </div>
        </div>

        {/* Finality Timeline */}
        <div className="glass-dark p-6 rounded-xl">
          <h4 className="text-lg font-bold text-purple-400 mb-4 text-center">
            Transaction Finality Timeline
          </h4>

          <div className="space-y-4">
            {[
              {
                time: "0s",
                event: "Transaction Submitted",
                desc: "Enters mempool",
                color: "blue",
              },
              {
                time: "~2-3s",
                event: "Network Propagation",
                desc: "Reaches all nodes",
                color: "green",
              },
              {
                time: "~12s",
                event: "Block Inclusion",
                desc: "Included in next slot",
                color: "yellow",
              },
              {
                time: "~13 min",
                event: "Finalized",
                desc: "2 epochs confirmed",
                color: "pink",
              },
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`flex items-center gap-4 p-3 bg-${step.color}-900/20 border border-${step.color}-500/30 rounded-lg`}
              >
                <div
                  className={`w-16 h-16 bg-${step.color}-600 rounded-lg flex items-center justify-center flex-shrink-0`}
                >
                  <span className="text-white font-bold text-sm">
                    {step.time}
                  </span>
                </div>
                <div>
                  <p className={`font-bold text-${step.color}-400`}>
                    {step.event}
                  </p>
                  <p className="text-xs text-gray-400">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Your ContentChain Contracts */}
        <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-purple-400 mb-3">
            🎯 Your Deployed Contracts (Sepolia)
          </h5>
          <div className="space-y-2">
            {Object.entries(CONTRACT_ADDRESSES).map(([name, addr]) => (
              <div
                key={name}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-gray-400">{name}:</span>
                <a
                  href={`https://sepolia.etherscan.io/address/${addr}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 font-mono"
                >
                  {addr.slice(0, 8)}...{addr.slice(-6)}
                </a>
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
          className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -30, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 12,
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
            <Send className="w-12 h-12 text-blue-400" />
            <h1 className="text-5xl font-black gradient-text">
              Transaction Lifecycle
            </h1>
          </div>
          <p className="text-xl text-gray-400">
            From wallet to blockchain: The complete journey
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {steps.map((step, index) => (
            <motion.button
              key={step.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentStep(step.id)}
              className={`px-4 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${
                currentStep === step.id
                  ? `bg-gradient-to-r from-${step.color}-600 to-${step.color}-400 text-white shadow-lg`
                  : "glass-dark text-gray-400 hover:text-white"
              }`}
            >
              <step.icon className="w-5 h-5" />
              <span className="hidden sm:inline text-sm">{index + 1}</span>
            </motion.button>
          ))}
        </div>

        {/* Current Step Title */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-2">
            {steps[currentStep].title}
          </h2>
          <p className="text-gray-400 text-sm">
            {steps[currentStep].description}
          </p>
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentStep === 0 && renderWalletCreation()}
            {currentStep === 1 && renderTransactionSigning()}
            {currentStep === 2 && renderBroadcasting()}
            {currentStep === 3 && renderMempool()}
            {currentStep === 4 && renderBlockInclusion()}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-6 py-3 glass-dark rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-all"
          >
            Previous
          </button>
          <button
            onClick={() =>
              setCurrentStep(Math.min(steps.length - 1, currentStep + 1))
            }
            disabled={currentStep === steps.length - 1}
            className="px-6 py-3 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next Step
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TransactionLifecycle;
