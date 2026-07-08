import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio,
  Wifi,
  Globe,
  Server,
  CheckCircle2,
  Clock,
  Shield,
} from "lucide-react";

const NetworkBroadcasting = ({
  transaction,
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [nodes, setNodes] = useState([]);
  const [propagation, setPropagation] = useState([]);
  const [broadcasting, setBroadcasting] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (isActive) {
      initializeNetwork();
    }
  }, [isActive]);

  const initializeNetwork = () => {
    // Create network topology
    const networkNodes = [
      { id: 0, x: 50, y: 50, label: "You", received: false, timestamp: null },
      {
        id: 1,
        x: 40,
        y: 20,
        label: "Node A",
        received: false,
        timestamp: null,
      },
      {
        id: 2,
        x: 60,
        y: 20,
        label: "Node B",
        received: false,
        timestamp: null,
      },
      {
        id: 3,
        x: 25,
        y: 40,
        label: "Node C",
        received: false,
        timestamp: null,
      },
      {
        id: 4,
        x: 75,
        y: 40,
        label: "Node D",
        received: false,
        timestamp: null,
      },
      {
        id: 5,
        x: 20,
        y: 70,
        label: "Node E",
        received: false,
        timestamp: null,
      },
      {
        id: 6,
        x: 50,
        y: 80,
        label: "Node F",
        received: false,
        timestamp: null,
      },
      {
        id: 7,
        x: 80,
        y: 70,
        label: "Node G",
        received: false,
        timestamp: null,
      },
    ];

    setNodes(networkNodes);
    startBroadcast(networkNodes);
  };

  const startBroadcast = (networkNodes) => {
    setBroadcasting(true);

    // Simulate gossip protocol propagation
    const delays = [0, 300, 500, 700, 900, 1200, 1500, 1800];

    delays.forEach((delay, idx) => {
      setTimeout(() => {
        setNodes((prev) =>
          prev.map((node) =>
            node.id === idx
              ? { ...node, received: true, timestamp: Date.now() }
              : node
          )
        );

        setPropagation((prev) => [...prev, idx]);

        if (idx === delays.length - 1) {
          setBroadcasting(false);
          setComplete(true);
          if (onComplete) onComplete(transaction);
        }
      }, delay);
    });
  };

  const getConnectionLines = () => {
    const connections = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 7],
      [5, 6],
      [6, 7],
      [1, 2],
      [3, 6],
    ];
    return connections;
  };

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      {isViewingRealData && realTransactionData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl border-2 border-green-500/50 bg-green-500/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-green-300">
                🎯 Real Transaction Broadcast
              </h4>
              <p className="text-xs text-gray-400">
                This transaction was broadcast to{" "}
                {realTransactionData.blockNumber
                  ? "Sepolia testnet nodes"
                  : "the network"}{" "}
                and included in block #{realTransactionData.blockNumber}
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
        <div className="w-20 h-20 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-green-500/30">
          <Radio className="w-10 h-10 text-green-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">
          Network Broadcasting
        </h3>
        <p className="text-gray-400">P2P Gossip Protocol & libp2p</p>
      </motion.div>

      {/* Network Visualization */}
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-lg font-bold text-green-400 mb-6 flex items-center gap-2">
          <Globe className="w-5 h-5" />
          Network Topology
        </h4>

        <div className="relative w-full aspect-square bg-gray-900/50 rounded-xl p-8">
          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {getConnectionLines().map(([from, to], idx) => {
              const fromNode = nodes[from];
              const toNode = nodes[to];
              if (!fromNode || !toNode) return null;

              const isActive = fromNode.received && toNode.received;

              return (
                <motion.line
                  key={idx}
                  x1={`${fromNode.x}%`}
                  y1={`${fromNode.y}%`}
                  x2={`${toNode.x}%`}
                  y2={`${toNode.y}%`}
                  stroke={isActive ? "#10b981" : "#374151"}
                  strokeWidth="2"
                  initial={{ pathLength: 0, opacity: 0.3 }}
                  animate={{
                    pathLength: 1,
                    opacity: isActive ? 0.6 : 0.3,
                    stroke: isActive ? "#10b981" : "#374151",
                  }}
                  transition={{ duration: 0.5 }}
                />
              );
            })}
          </svg>

          {/* Network Nodes */}
          {nodes.map((node, idx) => (
            <motion.div
              key={node.id}
              className="absolute"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              {/* Pulse animation when broadcasting */}
              <AnimatePresence>
                {node.received && broadcasting && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-4 border-green-500"
                    initial={{ scale: 1, opacity: 0.8 }}
                    animate={{ scale: 3, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </AnimatePresence>

              {/* Node */}
              <motion.div
                className={`relative w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all ${
                  node.received
                    ? "bg-gradient-to-br from-green-500/30 to-emerald-500/30 border-green-500"
                    : "bg-gray-800/50 border-gray-600"
                }`}
                animate={{
                  scale: node.received ? [1, 1.1, 1] : 1,
                  borderColor: node.received ? "#10b981" : "#4b5563",
                }}
                transition={{ duration: 0.3 }}
              >
                {node.id === 0 ? (
                  <Wifi
                    className={`w-6 h-6 ${
                      node.received ? "text-green-400" : "text-gray-500"
                    }`}
                  />
                ) : (
                  <Server
                    className={`w-6 h-6 ${
                      node.received ? "text-green-400" : "text-gray-500"
                    }`}
                  />
                )}

                {node.received && (
                  <motion.div
                    className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <CheckCircle2 className="w-3 h-3 text-white" />
                  </motion.div>
                )}
              </motion.div>

              {/* Node Label */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <p
                  className={`text-xs font-semibold ${
                    node.received ? "text-green-400" : "text-gray-500"
                  }`}
                >
                  {node.label}
                </p>
                {node.timestamp && (
                  <p className="text-xs text-gray-500">
                    {((Date.now() - node.timestamp) / 1000).toFixed(1)}s
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Propagation Stats */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl text-center"
        >
          <p className="text-2xl font-bold gradient-text">
            {propagation.length}/{nodes.length}
          </p>
          <p className="text-sm text-gray-400 mt-1">Nodes Reached</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-dark p-4 rounded-xl text-center"
        >
          <p className="text-2xl font-bold text-green-400">
            {broadcasting ? "..." : complete ? "100%" : "0%"}
          </p>
          <p className="text-sm text-gray-400 mt-1">Coverage</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-dark p-4 rounded-xl text-center"
        >
          <p className="text-2xl font-bold text-blue-400">P2P</p>
          <p className="text-sm text-gray-400 mt-1">Protocol</p>
        </motion.div>
      </div>

      {/* Technical Details */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-dark p-5 rounded-xl"
      >
        <h4 className="text-sm font-bold text-purple-400 mb-3">
          Gossip Protocol Process
        </h4>
        <div className="space-y-2 text-xs text-gray-300">
          <div className="flex items-start gap-2">
            <span className="text-purple-400">1.</span>
            <span>Node receives transaction from user wallet</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">2.</span>
            <span>Validates signature and transaction structure</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">3.</span>
            <span>
              Propagates to connected peers (typically 8-12 connections)
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">4.</span>
            <span>Each peer repeats process to their connections</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">5.</span>
            <span>Full network coverage achieved in ~2-5 seconds</span>
          </div>
        </div>
      </motion.div>

      {/* Protocol Info */}
      {complete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-dark p-5 rounded-xl border-2 border-green-500/30"
        >
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
            <div>
              <h4 className="text-sm font-bold text-green-400">
                Broadcast Complete
              </h4>
              <p className="text-xs text-gray-400">
                Transaction reached all network nodes
              </p>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-green-500/20 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-gray-400">Protocol</p>
              <p className="text-white font-semibold">libp2p / Gossipsub</p>
            </div>
            <div>
              <p className="text-gray-400">Propagation Time</p>
              <p className="text-white font-semibold">~1.8 seconds</p>
            </div>
            <div>
              <p className="text-gray-400">Hop Count</p>
              <p className="text-white font-semibold">2-3 hops</p>
            </div>
            <div>
              <p className="text-gray-400">Redundancy</p>
              <p className="text-white font-semibold">High (mesh topology)</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default NetworkBroadcasting;
