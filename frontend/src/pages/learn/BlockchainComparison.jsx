import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  Shield,
  Zap,
  Award,
  Info,
} from "lucide-react";

const BlockchainComparison = () => {
  const [activeChart, setActiveChart] = useState("gas");

  // Data for Execution Time (seconds per transaction)
  const executionTimeData = [
    { method: "Ethereum (PoW)", time: 22.5, ref: "[4]", color: "#ef4444" },
    { method: "Hyperledger", time: 1.25, ref: "[5]", color: "#f59e0b" },
    { method: "Hybrid (PBFT)", time: 3, ref: "[6]", color: "#eab308" },
    { method: "Consortium (PoA)", time: 3, ref: "[7]", color: "#84cc16" },
    { method: "Substrate (PoS)", time: 2, ref: "[8]", color: "#22c55e" },
    { method: "ContentChain", time: 1.5, ref: "Ours", color: "#8b5cf6" },
  ];

  // Data for Gas Cost (gwei per transaction)
  const gasCostData = [
    { method: "Ethereum (PoW)", cost: 300000, ref: "[4]", color: "#ef4444" },
    {
      method: "Hyperledger",
      cost: 0,
      ref: "[5]",
      color: "#f59e0b",
      note: "N/A",
    },
    { method: "Hybrid (PBFT)", cost: 100000, ref: "[6]", color: "#eab308" },
    { method: "Consortium (PoA)", cost: 35000, ref: "[7]", color: "#84cc16" },
    { method: "Substrate (PoS)", cost: 20000, ref: "[8]", color: "#22c55e" },
    { method: "ContentChain", cost: 35000, ref: "Ours", color: "#8b5cf6" },
  ];

  // Data for Block Confirmation Time (seconds)
  const confirmationTimeData = [
    { method: "Ethereum (PoW)", time: 90, ref: "[4]" },
    { method: "Hyperledger", time: 2, ref: "[5]" },
    { method: "Hybrid (PBFT)", time: 3.5, ref: "[6]" },
    { method: "Consortium (PoA)", time: 1.5, ref: "[7]" },
    { method: "Substrate (PoS)", time: 1, ref: "[8]" },
    { method: "ContentChain", time: 2, ref: "Ours" },
  ];

  // Data for Success Rate (%)
  const successRateData = [
    { method: "Ethereum (PoW)", rate: 96.5, ref: "[4]", color: "#ef4444" },
    { method: "Hyperledger", rate: 99.25, ref: "[5]", color: "#f59e0b" },
    { method: "Hybrid (PBFT)", rate: 98.5, ref: "[6]", color: "#eab308" },
    { method: "Consortium (PoA)", rate: 99, ref: "[7]", color: "#84cc16" },
    { method: "Substrate (PoS)", rate: 99.5, ref: "[8]", color: "#22c55e" },
    { method: "ContentChain", rate: 99.5, ref: "Ours", color: "#8b5cf6" },
  ];

  // Data for Fault Tolerance (%)
  const faultToleranceData = [
    { method: "Ethereum (PoW)", tolerance: 99.9, ref: "[4]", color: "#ef4444" },
    { method: "Hyperledger", tolerance: 99.99, ref: "[5]", color: "#f59e0b" },
    { method: "Hybrid (PBFT)", tolerance: 99.7, ref: "[6]", color: "#eab308" },
    { method: "Consortium (PoA)", tolerance: 99, ref: "[7]", color: "#84cc16" },
    {
      method: "Substrate (PoS)",
      tolerance: 99.8,
      ref: "[8]",
      color: "#22c55e",
    },
    { method: "ContentChain", tolerance: 99.9, ref: "Ours", color: "#8b5cf6" },
  ];

  // Scatter plot data: Fault Tolerance vs TPS
  const performanceScatterData = [
    { name: "Ethereum", tps: 20, tolerance: 99.9, color: "#ef4444" },
    { name: "Hyperledger", tps: 11500, tolerance: 99.99, color: "#f59e0b" },
    { name: "Hybrid", tps: 1000, tolerance: 99.7, color: "#eab308" },
    { name: "Consortium", tps: 500, tolerance: 99, color: "#84cc16" },
    { name: "Substrate", tps: 1000, tolerance: 99.8, color: "#22c55e" },
    { name: "ContentChain", tps: 7000, tolerance: 99.9, color: "#8b5cf6" },
  ];

  const chartOptions = [
    {
      id: "gas",
      name: "Gas Cost",
      icon: DollarSign,
      color: "from-green-500 to-emerald-500",
      description: "Transaction cost comparison in gwei",
    },
    {
      id: "execution",
      name: "Execution Time",
      icon: Clock,
      color: "from-blue-500 to-cyan-500",
      description: "Time per transaction in seconds",
    },
    {
      id: "confirmation",
      name: "Confirmation Time",
      icon: Zap,
      color: "from-yellow-500 to-orange-500",
      description: "Block finality time in seconds",
    },
    {
      id: "success",
      name: "Success Rate",
      icon: CheckCircle,
      color: "from-purple-500 to-pink-500",
      description: "Transaction success percentage",
    },
    {
      id: "fault",
      name: "Fault Tolerance",
      icon: Shield,
      color: "from-red-500 to-rose-500",
      description: "System resilience percentage",
    },
    {
      id: "performance",
      name: "Performance Matrix",
      icon: Award,
      color: "from-indigo-500 to-purple-500",
      description: "TPS vs Fault Tolerance",
    },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-dark p-3 rounded-lg border border-purple-500/30">
          <p className="text-white font-semibold text-sm mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.unit && ` ${entry.unit}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (activeChart) {
      case "gas":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={gasCostData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="method"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Gas Cost (gwei)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#9ca3af" }} />
              <Bar dataKey="cost" name="Gas Cost" radius={[8, 8, 0, 0]}>
                {gasCostData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case "execution":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={executionTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="method"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Time (seconds)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#9ca3af" }} />
              <Line
                type="monotone"
                dataKey="time"
                name="Execution Time"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: "#3b82f6", r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case "confirmation":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={confirmationTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="method"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Time (seconds)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#9ca3af" }} />
              <Bar
                dataKey="time"
                name="Confirmation Time"
                fill="#f59e0b"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case "success":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={successRateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="method"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis
                domain={[90, 100]}
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Success Rate (%)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#9ca3af" }} />
              <Bar dataKey="rate" name="Success Rate" radius={[8, 8, 0, 0]}>
                {successRateData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case "fault":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={faultToleranceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="method"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis
                domain={[98, 100]}
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Fault Tolerance (%)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#9ca3af" }} />
              <Bar
                dataKey="tolerance"
                name="Fault Tolerance"
                radius={[8, 8, 0, 0]}
              >
                {faultToleranceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case "performance":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                type="number"
                dataKey="tps"
                name="TPS"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Transactions Per Second (TPS)",
                  position: "insideBottom",
                  offset: -5,
                  fill: "#9ca3af",
                }}
                scale="log"
                domain={[10, 20000]}
              />
              <YAxis
                type="number"
                dataKey="tolerance"
                name="Fault Tolerance"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                label={{
                  value: "Fault Tolerance (%)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                }}
                domain={[98.5, 100]}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="glass-dark p-3 rounded-lg border border-purple-500/30">
                        <p className="text-white font-semibold text-sm mb-1">
                          {payload[0].payload.name}
                        </p>
                        <p className="text-xs text-blue-400">
                          TPS: {payload[0].value}
                        </p>
                        <p className="text-xs text-green-400">
                          Fault Tolerance: {payload[1].value}%
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter name="Blockchain Methods" data={performanceScatterData}>
                {performanceScatterData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const getChartInsights = () => {
    const insights = {
      gas: {
        winner: "ContentChain & Consortium",
        insight:
          "ContentChain achieves competitive gas costs (<50,000 gwei) using Polygon's Layer-2 scaling, making it ~6x cheaper than Ethereum PoW. Ideal for micro-licensing transactions.",
        metrics: [
          "ContentChain: <50,000 gwei (minting: 40k, licensing: 30k)",
          "Ethereum PoW: 100k-500k gwei (high congestion)",
          "Savings: ~85% cost reduction vs Ethereum",
        ],
      },
      execution: {
        winner: "ContentChain & Hyperledger",
        insight:
          "ContentChain delivers 1-5s execution time, optimized for real-time licensing operations. Comparable to private networks but with public transparency.",
        metrics: [
          "ContentChain: 1-5s (avg 1.5s for purchases)",
          "Ethereum PoW: 15-30s (mining delays)",
          "Speed improvement: ~10x faster than Ethereum",
        ],
      },
      confirmation: {
        winner: "Substrate & Consortium",
        insight:
          "ContentChain's ~2s block confirmation provides secure finality with 2-block confirmation, balancing speed and security for licensing transactions.",
        metrics: [
          "ContentChain: ~2s (full finality: 30 min)",
          "Ethereum PoW: 60-120s (PoW mining)",
          "Finality: 30x faster initial confirmation",
        ],
      },
      success: {
        winner: "ContentChain, Hyperledger & Substrate",
        insight:
          "ContentChain achieves ~99.5% success rate with robust error handling (Algorithm 8), matching top-tier private networks while maintaining public auditability.",
        metrics: [
          "ContentChain: ~99.5% (robust error handling)",
          "Ethereum PoW: 95-98% (congestion failures)",
          "Reliability: +3.5% improvement vs Ethereum",
        ],
      },
      fault: {
        winner: "Hyperledger",
        insight:
          "ContentChain delivers 99.9% fault tolerance with Polygon PoS and fraud-proof windows (Algorithm 5), matching public blockchain resilience standards.",
        metrics: [
          "ContentChain: ~99.9% (PoS + fraud proofs)",
          "Hyperledger: 99.99% (private network)",
          "Public advantage: Transparent + decentralized",
        ],
      },
      performance: {
        winner: "ContentChain",
        insight:
          "ContentChain optimally balances 7,000 TPS with 99.9% fault tolerance, outperforming most methods in both throughput and reliability for content licensing.",
        metrics: [
          "ContentChain: 7,000 TPS @ 99.9% tolerance",
          "Ethereum: 20 TPS @ 99.9% tolerance",
          "Sweet spot: 350x TPS with same reliability",
        ],
      },
    };

    return insights[activeChart] || insights.gas;
  };

  const currentInsight = getChartInsights();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold gradient-text mb-4">
            Blockchain Comparison Analysis
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            ContentChain vs. Existing Blockchain Methods - Comprehensive
            Performance Metrics
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
            <Info className="w-4 h-4" />
            <span>
              Based on benchmarks from related work [4]–[8] and ContentChain's
              optimized Polygon architecture
            </span>
          </div>
        </motion.div>

        {/* Chart Selection */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {chartOptions.map((option, idx) => {
            const Icon = option.icon;
            const isActive = activeChart === option.id;

            return (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setActiveChart(option.id)}
                className={`p-4 rounded-xl transition-all ${
                  isActive
                    ? "glass-dark border-2 border-purple-500 shadow-lg shadow-purple-500/30"
                    : "glass-dark border-2 border-gray-700 hover:border-purple-500/50"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-lg bg-gradient-to-br ${option.color} flex items-center justify-center mx-auto mb-3`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm font-bold text-white mb-1">
                  {option.name}
                </p>
                <p className="text-xs text-gray-400">{option.description}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Main Chart */}
        <motion.div
          key={activeChart}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="glass-dark p-8 rounded-2xl"
        >
          <h2 className="text-2xl font-bold text-white mb-6">
            {chartOptions.find((opt) => opt.id === activeChart)?.name}{" "}
            Comparison
          </h2>
          {renderChart()}
        </motion.div>

        {/* Insights */}
        <motion.div
          key={`insight-${activeChart}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-dark p-8 rounded-2xl"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-white">Key Insights</h3>
                <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full text-xs text-green-400 font-semibold">
                  Winner: {currentInsight.winner}
                </span>
              </div>
              <p className="text-gray-300 mb-4">{currentInsight.insight}</p>
              <div className="grid md:grid-cols-3 gap-4">
                {currentInsight.metrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-gray-800/50 rounded-lg border border-gray-700"
                  >
                    <p className="text-xs text-gray-400 mb-1">
                      Metric {idx + 1}
                    </p>
                    <p className="text-sm text-white">{metric}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Reference Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-dark p-6 rounded-xl"
        >
          <h3 className="text-lg font-bold text-white mb-4">References</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-red-400 font-bold">[4]</span>
              <span className="text-gray-400">
                Ethereum (PoW) - High security, high cost
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-orange-400 font-bold">[5]</span>
              <span className="text-gray-400">
                Hyperledger Fabric (RAFT) - Private, fast
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-yellow-400 font-bold">[6]</span>
              <span className="text-gray-400">
                Hybrid (PBFT) - Byzantine fault tolerant
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-lime-400 font-bold">[7]</span>
              <span className="text-gray-400">
                Consortium (PoA) - Fast with central bias
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-green-400 font-bold">[8]</span>
              <span className="text-gray-400">
                Substrate (PoS) - Low latency, no audit trail
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-purple-400 font-bold">Ours</span>
              <span className="text-gray-400">
                ContentChain (Polygon PoS) - Optimized for licensing
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default BlockchainComparison;
