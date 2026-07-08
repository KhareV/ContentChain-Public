"use client";

import React, { useState, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Text } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import {
  Blocks,
  Zap,
  Database,
  Clock,
  Hash,
  Activity,
  Shield,
  ExternalLink,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Award,
  UserCheck,
  Star,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Plus,
} from "lucide-react";
import { ethers } from "ethers";

// ========== 3D BLOCK CUBE COMPONENT ==========
function BlockCube({
  position,
  block,
  onSelect,
  isSelected,
  hasContentChain,
  index,
  isGenesis,
  isFinal,
}) {
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [scale, setScale] = useState(0.1);

  useFrame((state) => {
    if (meshRef.current) {
      // Smooth rotation
      meshRef.current.rotation.y += 0.005;

      // Smooth hover/select animation
      if (hovered || isSelected) {
        meshRef.current.position.y += (0.5 - meshRef.current.position.y) * 0.1;
      } else {
        meshRef.current.position.y += (0 - meshRef.current.position.y) * 0.1;
      }

      // Smooth scale-in animation
      if (scale < 1) {
        setScale(Math.min(1, scale + 0.05));
        meshRef.current.scale.setScalar(scale);
      }

      // Special pulse animation for genesis and final blocks
      if (isGenesis || isFinal) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
        meshRef.current.scale.setScalar(pulse * scale);
      }
    }
  });

  // Determine colors based on block type
  let cubeColor, emissiveColor, glowColor;

  if (isGenesis) {
    cubeColor = "#00ff88";
    emissiveColor = "#00ff88";
    glowColor = "#00ff88";
  } else if (isFinal) {
    cubeColor = "#ff0088";
    emissiveColor = "#ff0088";
    glowColor = "#ff0088";
  } else if (hasContentChain) {
    cubeColor = "#9f60ff";
    emissiveColor = "#9f60ff";
    glowColor = "#9f60ff";
  } else {
    cubeColor = "#1a1a3e";
    emissiveColor = hovered || isSelected ? "#60d4ff" : "#2a2a5e";
    glowColor = "#60d4ff";
  }

  return (
    <group
      ref={meshRef}
      position={position}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => onSelect(block)}
    >
      {/* Outer Glow Ring */}
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshBasicMaterial
          color={glowColor}
          wireframe
          transparent
          opacity={hovered || isSelected ? 0.7 : 0.4}
        />
      </mesh>

      {/* Secondary Glow */}
      <mesh rotation={[Math.PI / 4, 0, 0]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshBasicMaterial
          color={glowColor}
          wireframe
          transparent
          opacity={hovered || isSelected ? 0.5 : 0.25}
        />
      </mesh>

      {/* Main Cube with Enhanced Material */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.3, 1.3, 1.3]} />
        <meshStandardMaterial
          color={cubeColor}
          emissive={emissiveColor}
          emissiveIntensity={hovered || isSelected ? 1.2 : 0.7}
          roughness={0.3}
          metalness={0.8}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Inner Core */}
      <mesh scale={0.85}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color={glowColor}
          wireframe
          transparent
          opacity={hovered || isSelected ? 0.8 : 0.4}
        />
      </mesh>

      {/* Floating Particles for Selected/Special Blocks */}
      {(isSelected || isGenesis || isFinal) && (
        <>
          <mesh position={[0.8, 0.8, 0.8]} scale={0.1}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={glowColor} transparent opacity={0.6} />
          </mesh>
          <mesh position={[-0.8, 0.8, -0.8]} scale={0.1}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={glowColor} transparent opacity={0.6} />
          </mesh>
          <mesh position={[0.8, -0.8, -0.8]} scale={0.1}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={glowColor} transparent opacity={0.6} />
          </mesh>
          <mesh position={[-0.8, -0.8, 0.8]} scale={0.1}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={glowColor} transparent opacity={0.6} />
          </mesh>
        </>
      )}

      {/* Block Number Label */}
      <Text
        position={[0, 0, 0.8]}
        fontSize={0.28}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
        font="https://fonts.gstatic.com/s/orbitron/v29/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6xpmIyXjU1pg.woff"
      >
        #{block.number}
      </Text>

      {/* Special Labels */}
      {isGenesis && (
        <Text
          position={[0, -0.6, 0.8]}
          fontSize={0.18}
          color="#00ff88"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
          font="https://fonts.gstatic.com/s/orbitron/v29/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6xpmIyXjU1pg.woff"
        >
          GENESIS
        </Text>
      )}

      {isFinal && (
        <Text
          position={[0, -0.6, 0.8]}
          fontSize={0.18}
          color="#ff0088"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
          font="https://fonts.gstatic.com/s/orbitron/v29/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6xpmIyXjU1pg.woff"
        >
          LATEST
        </Text>
      )}

      {/* ContentChain Badge */}
      {hasContentChain && !isGenesis && !isFinal && (
        <Text
          position={[0, -0.6, 0.8]}
          fontSize={0.18}
          color="#00ff00"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
          font="https://fonts.gstatic.com/s/orbitron/v29/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6xpmIyXjU1pg.woff"
        >
          CC
        </Text>
      )}
    </group>
  );
}

// ========== CONNECTION LINE COMPONENT ==========
function ConnectionLine({ start, end, isSpecial }) {
  const lineRef = useRef(null);
  const tubeRef = useRef(null);

  useFrame((state) => {
    if (lineRef.current) {
      const material = lineRef.current.material;
      if (material) {
        material.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 3) * 0.4;
      }
    }

    if (tubeRef.current) {
      tubeRef.current.material.opacity =
        0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)];
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);

  return (
    <group>
      {/* Main Line */}
      <line
        ref={lineRef}
        geometry={new THREE.BufferGeometry().setFromPoints(points)}
      >
        <lineBasicMaterial
          color={isSpecial ? "#9f60ff" : "#60d4ff"}
          linewidth={2}
          transparent
          opacity={0.8}
        />
      </line>

      {/* Glowing Tube */}
      <mesh ref={tubeRef} geometry={tubeGeometry}>
        <meshBasicMaterial
          color={isSpecial ? "#9f60ff" : "#60d4ff"}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}

// ========== BLOCKCHAIN 3D SCENE ==========
function BlockchainScene({ blocks, selectedBlock, onSelectBlock }) {
  return (
    <Canvas camera={{ position: [0, 5, 20], fov: 60 }}>
      <color attach="background" args={["#0a0e27"]} />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[15, 15, 15]} intensity={2} color="#60d4ff" />
      <pointLight position={[-15, 15, 10]} intensity={1.5} color="#9f60ff" />
      <pointLight position={[0, -10, 5]} intensity={1} color="#ff00ff" />
      <spotLight
        position={[0, 20, 0]}
        angle={0.5}
        intensity={1}
        color="#ffffff"
      />

      {/* Blocks */}
      <group position={[-(blocks.length - 1) * 2.5, 0, 0]}>
        {blocks.map((block, index) => {
          const isGenesis = index === 0;
          const isFinal = index === blocks.length - 1;

          return (
            <group key={block.number}>
              <BlockCube
                position={[index * 5, 0, 0]}
                block={block}
                onSelect={onSelectBlock}
                isSelected={selectedBlock?.number === block.number}
                hasContentChain={block.hasContentChain}
                index={index}
                isGenesis={isGenesis}
                isFinal={isFinal}
              />

              {/* Connection to next block */}
              {index < blocks.length - 1 && (
                <ConnectionLine
                  start={[index * 5 + 0.6, 0, 0]}
                  end={[(index + 1) * 5 - 0.6, 0, 0]}
                  isSpecial={
                    block.hasContentChain || blocks[index + 1].hasContentChain
                  }
                />
              )}
            </group>
          );
        })}
      </group>

      {/* Controls */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        autoRotate
        autoRotateSpeed={1}
        minDistance={10}
        maxDistance={60}
      />

      <Environment preset="night" />
    </Canvas>
  );
}

// ========== BLOCK INFO PANEL ==========
function BlockInfo({ block, isGenesis, isFinal }) {
  const [copied, setCopied] = useState(null);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const formatHash = (hash) => {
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

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="w-96 bg-gradient-to-b from-gray-900/95 to-gray-950/95 backdrop-blur-2xl border-l border-purple-500/30 overflow-y-auto shadow-2xl"
    >
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="border-b border-purple-500/30 pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400">
              Block #{block.number}
            </h2>
            {isGenesis && (
              <span className="px-3 py-1.5 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-full text-xs font-bold text-green-400 shadow-lg shadow-green-500/20 animate-pulse">
                GENESIS
              </span>
            )}
            {isFinal && (
              <span className="px-3 py-1.5 bg-gradient-to-r from-pink-500/20 to-rose-500/20 border border-pink-500/50 rounded-full text-xs font-bold text-pink-400 shadow-lg shadow-pink-500/20 animate-pulse">
                LATEST
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 flex items-center gap-2">
            {block.hasContentChain ? (
              <span className="text-purple-400 font-semibold flex items-center gap-1.5 bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/30">
                <Shield className="w-3 h-3" />
                Contains ContentChain Transactions
              </span>
            ) : (
              <span className="bg-gray-800/50 px-3 py-1.5 rounded-lg border border-gray-700/50">
                Regular Sepolia Block
              </span>
            )}
          </p>
        </div>

        {/* Block Stats */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl p-4 border border-blue-500/30 shadow-lg shadow-blue-500/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                Transactions
              </span>
            </div>
            <p className="text-2xl font-black text-blue-300">
              {block.transactionCount}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-xl p-4 border border-purple-500/30 shadow-lg shadow-purple-500/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-5 h-5 text-purple-400" />
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                CC TXs
              </span>
            </div>
            <p className="text-2xl font-black text-purple-300">
              {block.contentChainTxs.length}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-xl p-4 border border-yellow-500/30 shadow-lg shadow-yellow-500/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                Gas Used
              </span>
            </div>
            <p className="text-2xl font-black text-yellow-300">
              {((block.gasUsed / block.gasLimit) * 100).toFixed(1)}%
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-xl p-4 border border-green-500/30 shadow-lg shadow-green-500/10"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-green-400" />
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                Time
              </span>
            </div>
            <p className="text-xs font-bold text-green-300">
              {new Date(block.timestamp * 1000).toLocaleTimeString()}
            </p>
          </motion.div>
        </div>

        {/* Hashes */}
        <div className="space-y-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Hash className="w-3 h-3" />
                Block Hash
              </label>
              <button
                onClick={() => copyToClipboard(block.hash, "hash")}
                className="hover:text-white transition-colors"
              >
                {copied === "hash" ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>
            <code className="text-xs text-purple-300 font-mono break-all">
              {block.hash}
            </code>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Hash className="w-3 h-3" />
                Parent Hash
              </label>
              <button
                onClick={() => copyToClipboard(block.parentHash, "parent")}
                className="hover:text-white transition-colors"
              >
                {copied === "parent" ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>
            <code className="text-xs text-blue-300 font-mono break-all">
              {block.parentHash}
            </code>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
              Timestamp
            </label>
            <p className="text-sm text-white">{formatTime(block.timestamp)}</p>
          </div>

          {block.miner && (
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Miner/Validator
                </label>
                <button
                  onClick={() => copyToClipboard(block.miner, "miner")}
                  className="hover:text-white transition-colors"
                >
                  {copied === "miner" ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
              <code className="text-xs text-gray-300 font-mono break-all">
                {block.miner}
              </code>
            </div>
          )}
        </div>

        {/* ContentChain Transactions */}
        {block.contentChainTxs.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4" />
              ContentChain Transactions ({block.contentChainTxs.length})
            </h3>
            {block.contentChainTxs.map((tx, idx) => (
              <div
                key={idx}
                className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/30"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-300">
                    {tx.contractName}
                  </span>
                  <button
                    onClick={() => openInEtherscan("tx", tx.hash)}
                    className="text-purple-400 hover:text-purple-300"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Hash:</span>
                    <span className="text-purple-300 font-mono">
                      {formatHash(tx.hash)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">From:</span>
                    <span className="text-blue-300 font-mono">
                      {formatHash(tx.from)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Etherscan Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openInEtherscan("block", block.number)}
          className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-purple-500/50 transition-all text-white"
        >
          <ExternalLink className="w-5 h-5" />
          View on Etherscan
        </motion.button>
      </div>
    </motion.div>
  );
}

// ========== MAIN COMPONENT ==========
export default function LiveBlockchainChain() {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [fetchProgress, setFetchProgress] = useState("");
  const [showAddNotification, setShowAddNotification] = useState(false);
  const [chainStats, setChainStats] = useState({
    totalTransactions: 0,
    activeContracts: 5,
    totalBlocks: 0,
    latestBlockNumber: 0,
  });
  const [gasPrice, setGasPrice] = useState({ standard: 0 });

  // Smart Contract Addresses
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

  const ALCHEMY_API_KEY = import.meta.env.VITE_ALCHEMY_API_KEY;
  const provider = new ethers.providers.JsonRpcProvider(
    `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}`
  );

  const fetchBlockchainData = async () => {
    try {
      setLoading(true);
      setError(null);
      setFetchProgress("Connecting to Sepolia...");

      const currentBlockNumber = await provider.getBlockNumber();
      setFetchProgress(`Latest block: ${currentBlockNumber}`);

      const feeData = await provider.getFeeData();
      const gasPriceGwei = feeData.gasPrice
        ? Number(ethers.utils.formatUnits(feeData.gasPrice, "gwei")).toFixed(2)
        : "0";
      setGasPrice({ standard: parseFloat(gasPriceGwei) });

      setFetchProgress("Searching for ContentChain transactions...");

      // Increased search range to capture more ContentChain blocks
      const fromBlock = Math.max(0, currentBlockNumber - 10000);

      const allLogs = [];
      for (const [contractName, contractAddress] of Object.entries(CONTRACTS)) {
        try {
          const logs = await provider.getLogs({
            fromBlock: fromBlock,
            toBlock: "latest",
            address: contractAddress,
          });
          console.log(`${contractName}: ${logs.length} events`);
          allLogs.push(...logs);
        } catch (err) {
          console.warn(`Failed to get logs for ${contractName}`);
        }
      }

      setFetchProgress(`Found ${allLogs.length} ContentChain events`);

      const ccBlockNumbers = [
        ...new Set(allLogs.map((log) => log.blockNumber)),
      ];

      console.log("ContentChain block numbers found:", ccBlockNumbers);

      const recentBlockNumbers = Array.from(
        { length: 10 },
        (_, i) => currentBlockNumber - i
      );

      // Known ContentChain blocks to ensure they're included
      const knownCCBlocks = [9551770];
      const validKnownBlocks = knownCCBlocks.filter(
        (blockNum) => blockNum >= fromBlock && blockNum <= currentBlockNumber
      );

      // Prioritize ContentChain blocks - take last 20 CC blocks + recent 10 blocks + known blocks
      const blockNumbersToFetch = [
        ...new Set([
          ...ccBlockNumbers.slice(-20),
          ...recentBlockNumbers,
          ...validKnownBlocks,
        ]),
      ]
        .sort((a, b) => a - b)
        .slice(-20); // Keep last 20 blocks total

      console.log("Blocks to fetch:", blockNumbersToFetch);

      setFetchProgress(`Loading ${blockNumbersToFetch.length} blocks...`);

      const blockPromises = blockNumbersToFetch.map((blockNum) =>
        provider.getBlock(blockNum, false).catch(() => null)
      );

      const fetchedBlocks = await Promise.all(blockPromises);
      const validBlocks = fetchedBlocks.filter((block) => block !== null);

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

        // If there are logs for this block, it has ContentChain activity
        if (ccTxHashes.size > 0) {
          console.log(
            `Block ${block.number} has ${ccTxHashes.size} ContentChain transaction(s)`
          );
        }

        for (const txHash of ccTxHashes) {
          try {
            const tx = await provider.getTransaction(txHash);
            if (tx && tx.to) {
              const toAddress = tx.to.toLowerCase();
              const contractName =
                CONTRACT_NAMES[toAddress] || "ContentChain Contract";

              contentChainTxs.push({
                hash: tx.hash,
                from: tx.from,
                to: tx.to,
                value: tx.value,
                gasLimit: tx.gasLimit,
                gasPrice: tx.gasPrice,
                nonce: tx.nonce,
                contractName: contractName,
              });
              totalContentChainTxs++;
            }
          } catch (err) {
            console.warn(`Failed to fetch tx ${txHash}:`, err.message);
            // Even if we can't fetch the transaction details,
            // we know it exists from the logs, so create a basic entry
            contentChainTxs.push({
              hash: txHash,
              from: "Unknown",
              to: "ContentChain Contract",
              contractName: "ContentChain Contract",
            });
            totalContentChainTxs++;
          }
        }

        processedBlocks.push({
          number: block.number,
          hash: block.hash,
          parentHash: block.parentHash,
          timestamp: block.timestamp,
          transactions: transactions,
          transactionCount: transactions.length,
          gasUsed: Number(block.gasUsed),
          gasLimit: Number(block.gasLimit),
          miner: block.miner || "",
          contentChainTxs: contentChainTxs,
          hasContentChain: contentChainTxs.length > 0,
        });

        // Log ContentChain blocks for debugging
        if (contentChainTxs.length > 0) {
          console.log(
            `✅ Block ${block.number} has ${contentChainTxs.length} ContentChain transactions`
          );
        }
      }

      processedBlocks.sort((a, b) => a.number - b.number);

      setBlocks(processedBlocks);
      if (processedBlocks.length > 0) {
        setSelectedBlock(processedBlocks[processedBlocks.length - 1]);
      }

      setChainStats({
        totalTransactions: totalContentChainTxs,
        activeContracts: 5,
        totalBlocks: processedBlocks.length,
        latestBlockNumber: currentBlockNumber,
      });

      setFetchProgress("");
      setLoading(false);
    } catch (err) {
      console.error("Error fetching blockchain data:", err);
      setError(err.message);
      setFetchProgress("");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockchainData();
  }, []);

  useEffect(() => {
    if (!isLiveMode) return;

    const interval = setInterval(() => {
      fetchBlockchainData();
    }, 60000);

    return () => clearInterval(interval);
  }, [isLiveMode]);

  // Function to add a sample block with animation
  const addSampleBlock = () => {
    if (blocks.length === 0) return;

    const lastBlock = blocks[blocks.length - 1];
    const newBlockNumber = lastBlock.number + 1;

    // Create a sample block
    const sampleBlock = {
      number: newBlockNumber,
      hash: `0x${Math.random().toString(16).substr(2, 64)}`,
      parentHash: lastBlock.hash,
      timestamp: Math.floor(Date.now() / 1000),
      transactions: [],
      transactionCount: Math.floor(Math.random() * 50) + 10,
      gasUsed: Math.floor(Math.random() * 10000000) + 5000000,
      gasLimit: 30000000,
      miner: `0x${Math.random().toString(16).substr(2, 40)}`,
      contentChainTxs:
        Math.random() > 0.5
          ? [
              {
                hash: `0x${Math.random().toString(16).substr(2, 64)}`,
                from: `0x${Math.random().toString(16).substr(2, 40)}`,
                to: CONTRACTS.ContentNFT,
                contractName: "Content NFT",
              },
            ]
          : [],
      hasContentChain: Math.random() > 0.5,
    };

    // Add the new block with animation
    setBlocks((prevBlocks) => [...prevBlocks, sampleBlock]);
    setSelectedBlock(sampleBlock);

    // Update stats
    setChainStats((prev) => ({
      ...prev,
      totalBlocks: prev.totalBlocks + 1,
      latestBlockNumber: newBlockNumber,
      totalTransactions:
        prev.totalTransactions + (sampleBlock.hasContentChain ? 1 : 0),
    }));

    // Show notification
    setShowAddNotification(true);
    setTimeout(() => setShowAddNotification(false), 3000);
  };

  return (
    <main className="w-full h-screen bg-gradient-to-br from-slate-950 via-purple-950/40 to-slate-950 overflow-hidden relative">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f12_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* Gradient Orbs */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute top-0 -right-4 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

      {/* Header */}
      <header className="w-full h-20 bg-gradient-to-r from-gray-900/70 via-purple-900/50 to-gray-900/70 backdrop-blur-2xl border-b border-purple-500/30 flex items-center justify-between px-8 relative z-10 shadow-lg shadow-purple-500/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/50">
            <Blocks className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient">
              ContentChain Live Explorer
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              <span className="text-purple-400">{blocks.length}</span> blocks •
              <span className="text-pink-400 ml-1">
                {chainStats.totalTransactions}
              </span>{" "}
              CC transactions •
              <span className="text-blue-400 ml-1">Sepolia Network</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Live Stats */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500/10 to-blue-600/10 rounded-xl border border-blue-500/30 backdrop-blur-sm shadow-lg shadow-blue-500/10">
              <Activity className="w-4 h-4 text-blue-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                  Block
                </span>
                <span className="text-sm font-bold text-blue-300">
                  #{chainStats.latestBlockNumber}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-500/10 to-orange-600/10 rounded-xl border border-yellow-500/30 backdrop-blur-sm shadow-lg shadow-yellow-500/10">
              <Zap className="w-4 h-4 text-yellow-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                  Gas
                </span>
                <span className="text-sm font-bold text-yellow-300">
                  {gasPrice.standard} Gwei
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="h-10 w-px bg-gray-700/50" />

          <button
            onClick={() => setIsLiveMode(!isLiveMode)}
            className={`px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg ${
              isLiveMode
                ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white shadow-green-500/30"
                : "bg-gradient-to-r from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 text-gray-300 shadow-gray-900/50"
            }`}
          >
            {isLiveMode ? (
              <>
                <Pause className="w-4 h-4" />
                <span className="relative">
                  Live
                  <span className="absolute -top-1 -right-2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                </span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Static
              </>
            )}
          </button>

          <button
            onClick={fetchBlockchainData}
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/30"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            Refresh
          </button>

          <button
            onClick={addSampleBlock}
            disabled={loading || blocks.length === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            Add Sample Block
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex w-full h-[calc(100vh-80px)] relative">
        {/* Loading State */}
        {loading && blocks.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="relative mb-6">
                <Loader2 className="w-20 h-20 text-purple-400 animate-spin mx-auto" />
                <div className="absolute inset-0 blur-xl bg-purple-500/30 animate-pulse" />
              </div>
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-gray-300 text-xl font-bold mb-2"
              >
                {fetchProgress || "Loading blockchain data..."}
              </motion.p>
              <p className="text-gray-500 text-sm">
                Fetching blocks from Sepolia network
              </p>
              <div className="mt-6 flex items-center justify-center gap-2">
                <div
                  className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-pink-500 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md"
            >
              <div className="relative mb-6">
                <AlertCircle className="w-20 h-20 text-red-400 mx-auto" />
                <div className="absolute inset-0 blur-xl bg-red-500/30 animate-pulse" />
              </div>
              <p className="text-red-400 font-bold text-2xl mb-3">
                Error Loading Data
              </p>
              <p className="text-gray-400 text-sm bg-gray-800/50 px-4 py-3 rounded-lg border border-red-500/30 mb-6">
                {error}
              </p>
              <button
                onClick={fetchBlockchainData}
                className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 rounded-xl font-bold flex items-center gap-2 mx-auto transition-all shadow-lg shadow-red-500/30"
              >
                <RotateCcw className="w-5 h-5" />
                Try Again
              </button>
            </motion.div>
          </div>
        )}

        {/* 3D Scene */}
        {!loading && !error && blocks.length > 0 && (
          <>
            <div className="flex-1 relative">
              <BlockchainScene
                blocks={blocks}
                selectedBlock={selectedBlock}
                onSelectBlock={setSelectedBlock}
              />

              {/* Legend */}
              <div className="absolute top-6 left-6 bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-2xl px-5 py-4 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20">
                <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Database className="w-3 h-3 text-purple-400" />
                  Block Types
                </h3>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-4 h-4 rounded-md bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-500/50 group-hover:scale-110 transition-transform"></div>
                    <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">
                      Genesis Block
                    </span>
                  </div>
                  <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-4 h-4 rounded-md bg-gradient-to-br from-pink-400 to-rose-500 shadow-lg shadow-pink-500/50 group-hover:scale-110 transition-transform"></div>
                    <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">
                      Latest Block
                    </span>
                  </div>
                  <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-4 h-4 rounded-md bg-gradient-to-br from-purple-400 to-violet-500 shadow-lg shadow-purple-500/50 group-hover:scale-110 transition-transform"></div>
                    <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">
                      ContentChain TX
                    </span>
                  </div>
                  <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-4 h-4 rounded-md bg-gradient-to-br from-blue-400 to-cyan-500 shadow-lg shadow-blue-500/50 group-hover:scale-110 transition-transform"></div>
                    <span className="text-xs text-gray-300 font-medium group-hover:text-white transition-colors">
                      Regular Block
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/50">
                  <p className="text-[10px] text-gray-500 italic">
                    Click blocks to view details
                  </p>
                </div>
              </div>
            </div>

            {/* Block Info Panel */}
            <AnimatePresence>
              {selectedBlock && (
                <BlockInfo
                  block={selectedBlock}
                  isGenesis={blocks.indexOf(selectedBlock) === 0}
                  isFinal={blocks.indexOf(selectedBlock) === blocks.length - 1}
                />
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Navigation Buttons */}
      {!loading && !error && blocks.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            delay: 0.5,
            type: "spring",
            stiffness: 300,
            damping: 30,
          }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-gradient-to-r from-gray-900/90 via-purple-900/80 to-gray-900/90 backdrop-blur-2xl px-6 py-4 rounded-2xl border border-purple-500/30 shadow-2xl shadow-purple-500/20 z-50"
        >
          <button
            onClick={() => {
              const currentIndex = blocks.indexOf(selectedBlock);
              if (currentIndex > 0) {
                setSelectedBlock(blocks[currentIndex - 1]);
              }
            }}
            disabled={!selectedBlock || blocks.indexOf(selectedBlock) === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:from-gray-700 disabled:to-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
          >
            ← Previous
          </button>

          <button
            onClick={() => setSelectedBlock(blocks[0])}
            className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105"
          >
            <Blocks className="w-4 h-4" />
            Genesis
          </button>

          <div className="px-6 py-3 bg-gradient-to-r from-gray-800/80 to-gray-700/80 rounded-xl border border-gray-600/50 shadow-inner">
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                Position
              </span>
              <span className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                {selectedBlock ? blocks.indexOf(selectedBlock) + 1 : 0} /{" "}
                {blocks.length}
              </span>
            </div>
          </div>

          <button
            onClick={() => setSelectedBlock(blocks[blocks.length - 1])}
            className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:scale-105"
          >
            <Activity className="w-4 h-4" />
            Latest
          </button>

          <button
            onClick={() => {
              const currentIndex = blocks.indexOf(selectedBlock);
              if (currentIndex < blocks.length - 1) {
                setSelectedBlock(blocks[currentIndex + 1]);
              }
            }}
            disabled={
              !selectedBlock ||
              blocks.indexOf(selectedBlock) === blocks.length - 1
            }
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:from-gray-700 disabled:to-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
          >
            Next →
          </button>
        </motion.div>
      )}

      {/* Block Addition Notification */}
      <AnimatePresence>
        {showAddNotification && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-24 right-6 z-50 bg-gradient-to-r from-cyan-900/95 to-blue-900/95 backdrop-blur-2xl border-2 border-cyan-500/50 rounded-2xl p-5 shadow-2xl shadow-cyan-500/30 max-w-sm"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/50">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                  New Block Added!
                  <Check className="w-5 h-5 text-green-400" />
                </h3>
                <p className="text-sm text-cyan-100 mb-2">
                  Block #{selectedBlock?.number} has been successfully added to
                  the chain.
                </p>
                <div className="flex items-center gap-2 text-xs text-cyan-300">
                  <Activity className="w-3 h-3" />
                  <span>{selectedBlock?.transactionCount} transactions</span>
                  {selectedBlock?.hasContentChain && (
                    <>
                      <span>•</span>
                      <Shield className="w-3 h-3 text-purple-400" />
                      <span className="text-purple-400">ContentChain TX</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
