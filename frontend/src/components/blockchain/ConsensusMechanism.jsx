import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  Zap,
  Trophy,
  Target,
  TrendingUp,
  Activity,
  Shield,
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
} from "recharts";
import { mineBlock } from "../../utils/crypto";

const ConsensusMechanism = ({
  transaction,
  onComplete,
  isActive,
  realTransactionData,
  isViewingRealData,
}) => {
  const [validators, setValidators] = useState([]);
  const [selectedValidator, setSelectedValidator] = useState(null);
  const [mining, setMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState(0);
  const [blockFound, setBlockFound] = useState(false);
  const [miningStats, setMiningStats] = useState({
    attempts: 0,
    hashRate: 0,
    difficulty: 4,
  });
  const [hashRateHistory, setHashRateHistory] = useState([]);

  useEffect(() => {
    if (isActive) {
      initializeValidators();
    }
  }, [isActive]);

  const initializeValidators = () => {
    const validatorList = [
      { id: 1, name: "Validator A", stake: 320, power: 0.25, wins: 0 },
      { id: 2, name: "Validator B", stake: 450, power: 0.35, wins: 0 },
      { id: 3, name: "Validator C", stake: 180, power: 0.14, wins: 0 },
      { id: 4, name: "Validator D", stake: 260, power: 0.2, wins: 0 },
      { id: 5, name: "Validator E", stake: 80, power: 0.06, wins: 0 },
    ];

    setValidators(validatorList);
    setTimeout(() => selectValidator(validatorList), 1000);
  };

  const selectValidator = (validatorList) => {
    // Simulate weighted random selection based on stake
    const random = Math.random();
    let cumulative = 0;

    for (const validator of validatorList) {
      cumulative += validator.power;
      if (random <= cumulative) {
        setSelectedValidator(validator);
        setTimeout(() => startMining(validator), 1000);
        break;
      }
    }
  };

  const startMining = (validator) => {
    setMining(true);
    let attempts = 0;
    const maxAttempts = 50000;

    const miningInterval = setInterval(() => {
      attempts += 1000;
      const progress = (attempts / maxAttempts) * 100;
      setMiningProgress(Math.min(progress, 100));

      const hashRate = 1000 / 0.1; // 10,000 H/s simulation
      setMiningStats({
        attempts,
        hashRate,
        difficulty: 4,
      });

      // Update hash rate history
      setHashRateHistory((prev) => {
        const newHistory = [
          ...prev,
          { time: attempts / 1000, rate: hashRate + Math.random() * 2000 },
        ];
        return newHistory.slice(-20);
      });

      // Simulate finding block
      if (attempts >= maxAttempts || Math.random() < 0.02) {
        clearInterval(miningInterval);
        setMining(false);
        setBlockFound(true);
        setMiningProgress(100);

        // Update validator wins
        setValidators((prev) =>
          prev.map((v) =>
            v.id === validator.id ? { ...v, wins: v.wins + 1 } : v
          )
        );

        if (onComplete) {
          const blockData = {
            validator: validator.name,
            attempts,
            timestamp: Date.now(),
            transactions: [transaction],
          };
          setTimeout(() => onComplete(blockData), 1000);
        }
      }
    }, 100);
  };

  return (
    <div className="space-y-6">
      {/* Real Data Banner */}
      {isViewingRealData && realTransactionData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-dark p-4 rounded-xl border-2 border-orange-500/50 bg-orange-500/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-orange-300">
                🎯 Real Consensus Data
              </h4>
              <p className="text-xs text-gray-400">
                This transaction was validated and included in block #
                {realTransactionData.blockNumber} on Sepolia (Proof of Stake)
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
        <div className="w-20 h-20 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-orange-500/30">
          <Cpu className="w-10 h-10 text-orange-400" />
        </div>
        <h3 className="text-2xl font-bold gradient-text mb-2">
          Consensus Mechanism
        </h3>
        <p className="text-gray-400">
          Proof of Stake - Validator Selection & Mining
        </p>
      </motion.div>

      {/* Validator Selection */}
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-lg font-bold text-orange-400 mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Validator Selection (Weighted Random)
        </h4>

        <div className="space-y-3">
          {validators.map((validator, idx) => {
            const isSelected = selectedValidator?.id === validator.id;

            return (
              <motion.div
                key={validator.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isSelected
                    ? "bg-gradient-to-r from-orange-900/30 to-red-900/30 border-orange-500"
                    : "bg-gray-800/50 border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isSelected ? "bg-orange-500/30" : "bg-gray-700"
                      }`}
                    >
                      <Cpu
                        className={`w-5 h-5 ${
                          isSelected ? "text-orange-400" : "text-gray-500"
                        }`}
                      />
                    </div>
                    <div>
                      <p
                        className={`font-semibold ${
                          isSelected ? "text-orange-400" : "text-white"
                        }`}
                      >
                        {validator.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {validator.stake} ETH staked
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${
                        isSelected ? "text-orange-400" : "text-gray-400"
                      }`}
                    >
                      {(validator.power * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-500">selection chance</p>
                  </div>
                </div>

                {/* Power Bar */}
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${
                      isSelected
                        ? "bg-gradient-to-r from-orange-500 to-red-500"
                        : "bg-gray-600"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${validator.power * 100}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                  />
                </div>

                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-3 pt-3 border-t border-orange-500/30"
                  >
                    <div className="flex items-center gap-2 text-sm text-orange-400">
                      <Zap className="w-4 h-4" />
                      <span>Selected to propose next block</span>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mining Progress */}
      <AnimatePresence>
        {selectedValidator && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-dark p-6 rounded-xl"
          >
            <h4 className="text-lg font-bold text-purple-400 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Block Mining Progress
            </h4>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">
                  Finding valid block hash...
                </span>
                <span className="text-sm font-bold text-white">
                  {miningProgress.toFixed(1)}%
                </span>
              </div>
              <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500"
                  style={{ width: `${miningProgress}%` }}
                />
              </div>
            </div>

            {/* Mining Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="glass-dark p-4 rounded-xl text-center">
                <p className="text-2xl font-bold gradient-text">
                  {(miningStats.hashRate / 1000).toFixed(1)}k
                </p>
                <p className="text-xs text-gray-400 mt-1">Hash Rate (H/s)</p>
              </div>

              <div className="glass-dark p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-orange-400">
                  {(miningStats.attempts / 1000).toFixed(0)}k
                </p>
                <p className="text-xs text-gray-400 mt-1">Attempts</p>
              </div>

              <div className="glass-dark p-4 rounded-xl text-center">
                <p className="text-2xl font-bold text-blue-400">
                  {miningStats.difficulty}
                </p>
                <p className="text-xs text-gray-400 mt-1">Difficulty (0s)</p>
              </div>
            </div>

            {/* Hash Rate Chart */}
            {hashRateHistory.length > 0 && (
              <div className="glass-dark p-4 rounded-xl">
                <p className="text-sm font-semibold text-gray-400 mb-3">
                  Hash Rate Over Time
                </p>
                <ResponsiveContainer width="100%" height={120}>
                  <LineChart data={hashRateHistory}>
                    <XAxis
                      dataKey="time"
                      stroke="#6b7280"
                      fontSize={10}
                      tickFormatter={(val) => `${val}s`}
                    />
                    <YAxis stroke="#6b7280" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1f2937",
                        border: "1px solid #374151",
                        borderRadius: "0.5rem",
                      }}
                      formatter={(value) => [
                        `${(value / 1000).toFixed(1)}k H/s`,
                        "Hash Rate",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="rate"
                      stroke="#a855f7"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {blockFound && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-2 border-green-500/50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500/30 rounded-full flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-green-400">
                      Block Found!
                    </h4>
                    <p className="text-sm text-gray-400">
                      Valid hash found after{" "}
                      {(miningStats.attempts / 1000).toFixed(0)}k attempts
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consensus Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass-dark p-5 rounded-xl"
      >
        <h4 className="text-sm font-bold text-purple-400 mb-3">
          Proof of Stake Consensus
        </h4>
        <div className="space-y-2 text-xs text-gray-300">
          <div className="flex items-start gap-2">
            <span className="text-purple-400">1.</span>
            <span>Validators stake ETH as collateral for network security</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">2.</span>
            <span>Selection probability proportional to stake amount</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">3.</span>
            <span>
              Selected validator proposes block with pending transactions
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">4.</span>
            <span>
              Must find hash meeting difficulty target (leading zeros)
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-400">5.</span>
            <span>
              Block reward + transaction fees given to successful validator
            </span>
          </div>
        </div>
      </motion.div>

      {/* Validator Comparison */}
      <div className="glass-dark p-6 rounded-xl">
        <h4 className="text-sm font-bold text-purple-400 mb-4">
          Validator Stakes Distribution
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={validators}>
            <XAxis
              dataKey="name"
              stroke="#6b7280"
              fontSize={10}
              tickFormatter={(val) => val.split(" ")[1]}
            />
            <YAxis stroke="#6b7280" fontSize={10} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1f2937",
                border: "1px solid #374151",
                borderRadius: "0.5rem",
              }}
              formatter={(value, name) => [
                name === "stake"
                  ? `${value} ETH`
                  : `${(value * 100).toFixed(1)}%`,
                name === "stake" ? "Staked" : "Power",
              ]}
            />
            <Bar dataKey="stake" fill="#a855f7" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ConsensusMechanism;
