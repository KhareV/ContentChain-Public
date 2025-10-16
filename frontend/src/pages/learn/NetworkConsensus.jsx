import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network,
  Users,
  Boxes,
  Shield,
  Zap,
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Activity,
} from "lucide-react";

const NetworkConsensus = () => {
  const [activeView, setActiveView] = useState("network");

  const views = [
    {
      id: "network",
      title: "P2P Network Architecture",
      icon: Network,
      color: "blue",
    },
    {
      id: "consensus",
      title: "Consensus Mechanisms",
      icon: Shield,
      color: "purple",
    },
    {
      id: "validators",
      title: "Validator Economics",
      icon: Users,
      color: "green",
    },
    {
      id: "finality",
      title: "Finality & Forks",
      icon: Target,
      color: "red",
    },
  ];

  const renderNetworkArchitecture = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-blue-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Ethereum P2P Network
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum uses a decentralized peer-to-peer network where nodes
          communicate directly without central servers. Currently ~6,000+ active
          nodes worldwide.
        </p>

        {/* Network Layers */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="glass-dark p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <Network className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-blue-400">
                Execution Layer (EL)
              </h4>
            </div>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                • <strong>Protocol:</strong> devp2p (RLPx encryption)
              </li>
              <li>
                • <strong>Clients:</strong> Geth, Nethermind, Erigon, Besu
              </li>
              <li>
                • <strong>Purpose:</strong> Transaction processing & EVM
                execution
              </li>
              <li>
                • <strong>Discovery:</strong> Kademlia DHT (UDP)
              </li>
              <li>
                • <strong>Default Peers:</strong> 25-50 connections
              </li>
            </ul>
          </div>

          <div className="glass-dark p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-purple-400">
                Consensus Layer (CL)
              </h4>
            </div>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                • <strong>Protocol:</strong> libp2p (Gossipsub)
              </li>
              <li>
                • <strong>Clients:</strong> Prysm, Lighthouse, Teku, Nimbus
              </li>
              <li>
                • <strong>Purpose:</strong> Block proposal & attestation
              </li>
              <li>
                • <strong>Discovery:</strong> discv5 (ENR records)
              </li>
              <li>
                • <strong>Default Peers:</strong> 50-70 connections
              </li>
            </ul>
          </div>
        </div>

        {/* Node Types */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-blue-400 mb-4">
            Node Types & Roles
          </h4>

          <div className="space-y-4">
            {[
              {
                type: "Full Node",
                desc: "Stores complete blockchain state, validates all transactions",
                storage: "~1TB (growing)",
                requirements: "Moderate hardware, full security",
                color: "blue",
              },
              {
                type: "Archive Node",
                desc: "Full node + historical state snapshots for every block",
                storage: "~12TB+",
                requirements: "High-end hardware, for blockchain explorers",
                color: "purple",
              },
              {
                type: "Light Node",
                desc: "Downloads block headers only, requests data on-demand",
                storage: "~500MB",
                requirements: "Low hardware, trust assumptions",
                color: "green",
              },
              {
                type: "Validator Node",
                desc: "Full node + staking 32 ETH to propose blocks",
                storage: "~1TB + CL data",
                requirements: "32 ETH stake, 99.9% uptime",
                color: "yellow",
              },
            ].map((node, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 bg-${node.color}-900/20 border border-${node.color}-500/30 rounded-lg`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 bg-${node.color}-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1`}
                  >
                    <Network className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h5 className={`font-bold text-${node.color}-400 mb-1`}>
                      {node.type}
                    </h5>
                    <p className="text-sm text-gray-300 mb-2">{node.desc}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Storage: </span>
                        <span className="text-white font-mono">
                          {node.storage}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Requires: </span>
                        <span className="text-white">{node.requirements}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Gossip Protocol */}
        <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-blue-400 mb-2">
            📡 Gossip Protocol (GossipSub)
          </h5>
          <p className="text-xs text-gray-400 mb-3">
            Ethereum's consensus layer uses GossipSub for efficient message
            propagation:
          </p>
          <ul className="space-y-1 text-xs text-gray-400">
            <li>
              • <strong>Topics:</strong> Separate channels for blocks,
              attestations, etc.
            </li>
            <li>
              • <strong>Mesh Formation:</strong> Each peer maintains connections
              to ~6 peers per topic
            </li>
            <li>
              • <strong>Flood Publishing:</strong> New messages sent to all mesh
              peers
            </li>
            <li>
              • <strong>Peer Scoring:</strong> Bad actors get low scores and
              disconnected
            </li>
            <li>
              • <strong>Propagation Time:</strong> ~500ms to reach 90% of
              network
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderConsensusMechanisms = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-purple-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Proof of Stake Consensus
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum transitioned from Proof of Work to Proof of Stake in
          September 2022 (The Merge), implementing the Gasper consensus protocol
          combining Casper FFG and LMD GHOST.
        </p>

        {/* Timeline */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-purple-400 mb-4">
            Block Production Timeline
          </h4>

          <div className="space-y-4">
            {[
              {
                time: "Slot 0 (t=0s)",
                event: "Block Proposed",
                actor: "Randomly selected validator",
                desc: "Validator collects txs from mempool, builds block",
              },
              {
                time: "Slot 0 (t=4s)",
                event: "Attestations Begin",
                actor: "Committee of ~128 validators",
                desc: "Validators attest to head block they observe",
              },
              {
                time: "Slot 1 (t=12s)",
                event: "Next Block Proposed",
                actor: "Next validator in rotation",
                desc: "Includes previous block's attestations",
              },
              {
                time: "Epoch 1 (32 slots)",
                event: "Justified Checkpoint",
                actor: "Supermajority (>2/3) of validators",
                desc: "Checkpoint justified with enough attestations",
              },
              {
                time: "Epoch 2 (64 slots)",
                event: "Finalized Checkpoint",
                actor: "Network consensus",
                desc: "Previous epoch finalized, economically irreversible",
              },
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
                className="flex gap-4 items-start"
              >
                <div className="w-24 flex-shrink-0">
                  <div className="bg-purple-600 text-white text-xs font-bold px-3 py-2 rounded-lg text-center">
                    {step.time}
                  </div>
                </div>
                <div className="flex-1 glass-dark p-4 rounded-lg">
                  <h5 className="font-bold text-purple-400 mb-1">
                    {step.event}
                  </h5>
                  <p className="text-xs text-gray-400 mb-2">
                    <strong>Actor:</strong> {step.actor}
                  </p>
                  <p className="text-xs text-gray-300">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Gasper Components */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              LMD GHOST (Fork Choice)
            </h5>
            <p className="text-xs text-gray-400 mb-3">
              Latest Message Driven Greedy Heaviest Observed SubTree - decides
              which chain is canonical when forks occur.
            </p>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Weight:</strong> Each validator's latest attestation
              </li>
              <li>
                • <strong>Rule:</strong> Follow chain with most attestation
                weight
              </li>
              <li>
                • <strong>Purpose:</strong> Fast confirmation (~4-8 seconds)
              </li>
              <li>
                • <strong>Security:</strong> Resistant to balancing attacks
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-green-400 mb-3">
              Casper FFG (Finality)
            </h5>
            <p className="text-xs text-gray-400 mb-3">
              Friendly Finality Gadget - provides economic finality through
              checkpoints every epoch.
            </p>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                • <strong>Checkpoints:</strong> First block of each epoch
              </li>
              <li>
                • <strong>Justified:</strong> {">"}2/3 validators attest
              </li>
              <li>
                • <strong>Finalized:</strong> Next epoch's checkpoint justified
              </li>
              <li>
                • <strong>Slashing:</strong> Conflicting votes get penalized
              </li>
            </ul>
          </div>
        </div>

        {/* Validator Duties */}
        <div className="glass-dark p-6 rounded-xl">
          <h4 className="text-lg font-bold text-purple-400 mb-4">
            Validator Responsibilities
          </h4>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                duty: "Propose Blocks",
                frequency: "~1 per 2 months",
                reward: "~0.02 ETH",
                desc: "Build block with transactions and attestations",
              },
              {
                duty: "Attest",
                frequency: "Once per epoch",
                reward: "~0.00004 ETH",
                desc: "Vote on head block and justified checkpoint",
              },
              {
                duty: "Sync Committee",
                frequency: "~2 years rotation",
                reward: "Higher rewards",
                desc: "Help light clients sync to chain head",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg"
              >
                <h6 className="font-bold text-purple-400 mb-2">{item.duty}</h6>
                <div className="space-y-1 text-xs">
                  <p>
                    <span className="text-gray-500">Frequency: </span>
                    <span className="text-white">{item.frequency}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Reward: </span>
                    <span className="text-green-400">{item.reward}</span>
                  </p>
                  <p className="text-gray-400 mt-2">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison with Other Consensus */}
        <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-purple-400 mb-3">
            🔄 Comparison with Other Consensus Mechanisms
          </h5>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-purple-500/30">
                  <th className="text-left p-2">Mechanism</th>
                  <th className="text-left p-2">Used By</th>
                  <th className="text-left p-2">Finality</th>
                  <th className="text-left p-2">Energy</th>
                  <th className="text-left p-2">Security Model</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-800">
                  <td className="p-2 font-bold text-green-400">PoS (Gasper)</td>
                  <td className="p-2">Ethereum</td>
                  <td className="p-2">~13 min</td>
                  <td className="p-2">Very Low</td>
                  <td className="p-2">Economic slashing</td>
                </tr>
                <tr className="border-b border-gray-800">
                  <td className="p-2 font-bold text-blue-400">PoW</td>
                  <td className="p-2">Bitcoin</td>
                  <td className="p-2">Probabilistic</td>
                  <td className="p-2">Very High</td>
                  <td className="p-2">51% hash rate</td>
                </tr>
                <tr className="border-b border-gray-800">
                  <td className="p-2 font-bold text-yellow-400">DPoS</td>
                  <td className="p-2">EOS, Tron</td>
                  <td className="p-2">~1 sec</td>
                  <td className="p-2">Low</td>
                  <td className="p-2">Delegated voting</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-purple-400">PBFT</td>
                  <td className="p-2">Hyperledger</td>
                  <td className="p-2">Instant</td>
                  <td className="p-2">Very Low</td>
                  <td className="p-2">2/3 honest nodes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderValidatorEconomics = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-green-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Validator Economics & Incentives
        </h3>
        <p className="text-gray-400 mb-6">
          Ethereum's security relies on economic incentives. Validators earn
          rewards for honest behavior and face slashing penalties for malicious
          actions.
        </p>

        {/* Staking Overview */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-green-400 mb-4">
            Current Network Stats (2024)
          </h4>

          <div className="grid md:grid-cols-4 gap-4">
            {[
              {
                label: "Total Staked ETH",
                value: "~32M+",
                desc: "~26% of supply",
                color: "green",
              },
              {
                label: "Active Validators",
                value: "~1M+",
                desc: "32 ETH each",
                color: "blue",
              },
              {
                label: "APR (Base)",
                value: "3-5%",
                desc: "Varies with stake",
                color: "yellow",
              },
              {
                label: "Min Stake",
                value: "32 ETH",
                desc: "~$70k USD",
                color: "purple",
              },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 bg-${stat.color}-900/20 border border-${stat.color}-500/30 rounded-xl text-center`}
              >
                <p className={`text-3xl font-bold text-${stat.color}-400 mb-1`}>
                  {stat.value}
                </p>
                <p className="text-sm text-white mb-1">{stat.label}</p>
                <p className="text-xs text-gray-400">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Reward Structure */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <h5 className="text-sm font-bold text-green-400">
                Validator Rewards
              </h5>
            </div>
            <ul className="space-y-3 text-xs text-gray-300">
              <li>
                <strong className="text-green-400">Attestation Rewards:</strong>{" "}
                Earned every epoch for correct votes (~0.00004 ETH)
              </li>
              <li>
                <strong className="text-green-400">Block Proposal:</strong> Base
                reward + priority fees + MEV tips (~0.02-0.1 ETH)
              </li>
              <li>
                <strong className="text-green-400">Sync Committee:</strong>{" "}
                Enhanced rewards for 27 hours of duty (~0.1 ETH)
              </li>
              <li>
                <strong className="text-green-400">Inclusion Distance:</strong>{" "}
                Bonus for quick attestation inclusion
              </li>
            </ul>
            <div className="mt-4 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
              <p className="text-xs text-green-400">
                <strong>Annual Yield:</strong> ~3-5% base + execution layer tips
              </p>
            </div>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <h5 className="text-sm font-bold text-red-400">
                Slashing & Penalties
              </h5>
            </div>
            <ul className="space-y-3 text-xs text-gray-300">
              <li>
                <strong className="text-red-400">Double Attestation:</strong>{" "}
                Voting for two different blocks in same slot (≥1 ETH slashed)
              </li>
              <li>
                <strong className="text-red-400">Surround Vote:</strong>{" "}
                Contradictory checkpoint votes (≥1 ETH slashed)
              </li>
              <li>
                <strong className="text-red-400">Double Proposal:</strong>{" "}
                Proposing two blocks in same slot (≥1 ETH slashed)
              </li>
              <li>
                <strong className="text-red-400">Inactivity Leak:</strong>{" "}
                Offline during finality issues (~0.00001 ETH per epoch)
              </li>
            </ul>
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
              <p className="text-xs text-red-400">
                <strong>Correlation Penalty:</strong> More validators slashed
                simultaneously = higher penalties
              </p>
            </div>
          </div>
        </div>

        {/* Staking Options */}
        <div className="glass-dark p-6 rounded-xl">
          <h4 className="text-lg font-bold text-green-400 mb-4">
            Staking Participation Options
          </h4>

          <div className="space-y-3">
            {[
              {
                option: "Solo Staking",
                requirements: "32 ETH + hardware + technical knowledge",
                pros: "Full rewards, maximum decentralization, no intermediaries",
                cons: "High capital requirement, technical complexity, 24/7 uptime",
                yield: "~4-5% APR",
              },
              {
                option: "Staking Pool (Lido, Rocket Pool)",
                requirements: "Any amount of ETH",
                pros: "Low barrier to entry, liquid staking tokens, no hardware",
                cons: "Small fees (~10%), smart contract risk, centralization concerns",
                yield: "~3.5-4.5% APR",
              },
              {
                option: "Centralized Exchange (Coinbase, Kraken)",
                requirements: "Any amount of ETH",
                pros: "Easy setup, no technical knowledge required",
                cons: "Higher fees, custody risk, KYC required, less decentralized",
                yield: "~3-4% APR",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
                className="p-4 bg-green-900/20 border border-green-500/30 rounded-lg"
              >
                <h6 className="font-bold text-green-400 mb-2">{item.option}</h6>
                <div className="space-y-2 text-xs">
                  <p>
                    <span className="text-gray-500">Requirements: </span>
                    <span className="text-gray-300">{item.requirements}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Pros: </span>
                    <span className="text-green-300">{item.pros}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Cons: </span>
                    <span className="text-red-300">{item.cons}</span>
                  </p>
                  <p>
                    <span className="text-gray-500">Typical Yield: </span>
                    <span className="text-yellow-400 font-bold">
                      {item.yield}
                    </span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Economic Security */}
        <div className="mt-6 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-green-400 mb-2">
            💰 Economic Security Model
          </h5>
          <p className="text-xs text-gray-400 mb-2">
            With ~$70B+ staked (32M ETH × $2200), attacking Ethereum requires
            acquiring {">"}2/3 of staked ETH (~$47B+). Such an attack would:
          </p>
          <ul className="space-y-1 text-xs text-gray-400">
            <li>• Trigger massive slashing of attacker's stake</li>
            <li>• Cause ETH price to crash, destroying attacker's wealth</li>
            <li>• Allow honest chain to fork away, recovering the network</li>
            <li>• Make attack economically irrational (cost {">"} benefit)</li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderFinalityForks = () => (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-2xl border-2 border-red-500/30">
        <h3 className="text-2xl font-bold mb-4 gradient-text">
          Finality & Chain Forks
        </h3>
        <p className="text-gray-400 mb-6">
          Understanding how Ethereum achieves consensus finality and handles
          temporary chain splits (forks).
        </p>

        {/* Finality Process */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-red-400 mb-4">
            Finality Process (Casper FFG)
          </h4>

          <div className="space-y-6">
            {/* Visual Timeline */}
            <div className="flex items-center gap-4 overflow-x-auto pb-4">
              {[
                { epoch: "N", status: "Proposed", color: "gray" },
                { epoch: "N+1", status: "Justified", color: "yellow" },
                { epoch: "N+2", status: "Finalized", color: "green" },
              ].map((step, index) => (
                <React.Fragment key={index}>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.2 }}
                    className="flex flex-col items-center flex-shrink-0"
                  >
                    <div
                      className={`w-20 h-20 bg-${step.color}-600 rounded-xl flex items-center justify-center`}
                    >
                      <div className="text-center">
                        <p className="text-xs text-white opacity-80">Epoch</p>
                        <p className="text-lg font-bold text-white">
                          {step.epoch}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`text-xs text-${step.color}-400 mt-2 font-bold`}
                    >
                      {step.status}
                    </p>
                  </motion.div>
                  {index < 2 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: 40 }}
                      transition={{ delay: index * 0.2 + 0.1 }}
                      className="h-1 bg-gradient-to-r from-gray-600 to-green-600"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Finality Conditions */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  stage: "Proposed",
                  condition: "Block produced",
                  reversible: true,
                  time: "~12 seconds",
                },
                {
                  stage: "Justified",
                  condition: ">2/3 validators attest",
                  reversible: true,
                  time: "~6.4 minutes",
                },
                {
                  stage: "Finalized",
                  condition: "Next epoch justified",
                  reversible: false,
                  time: "~13 minutes",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className={`p-4 ${
                    item.reversible
                      ? "bg-yellow-900/20 border-yellow-500/30"
                      : "bg-green-900/20 border-green-500/30"
                  } border rounded-lg`}
                >
                  <h6
                    className={`font-bold ${
                      item.reversible ? "text-yellow-400" : "text-green-400"
                    } mb-2`}
                  >
                    {item.stage}
                  </h6>
                  <p className="text-xs text-gray-400 mb-2">{item.condition}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Time:</span>
                    <span className="text-white font-bold">{item.time}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-gray-500">Reversible:</span>
                    <span
                      className={`font-bold ${
                        item.reversible ? "text-yellow-400" : "text-green-400"
                      }`}
                    >
                      {item.reversible ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fork Types */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-blue-400 mb-3">
              Temporary Forks (Normal)
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <strong>Cause:</strong> Network latency, simultaneous block
                proposals
              </li>
              <li>
                <strong>Duration:</strong> Usually resolved within 1-2 slots
                (12-24 sec)
              </li>
              <li>
                <strong>Resolution:</strong> LMD GHOST fork choice selects
                heavier chain
              </li>
              <li>
                <strong>Impact:</strong> Minimal, expected part of operation
              </li>
              <li>
                <strong>Example:</strong> Two validators propose blocks
                simultaneously
              </li>
            </ul>
          </div>

          <div className="glass-dark p-4 rounded-xl">
            <h5 className="text-sm font-bold text-red-400 mb-3">
              Hard Forks (Protocol Upgrades)
            </h5>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <strong>Cause:</strong> Intentional protocol changes (EIPs)
              </li>
              <li>
                <strong>Planning:</strong> Months of coordination, testing
              </li>
              <li>
                <strong>Types:</strong> Backward-incompatible rule changes
              </li>
              <li>
                <strong>Examples:</strong> The Merge (2022), Shanghai (2023),
                Dencun (2024)
              </li>
              <li>
                <strong>Risk:</strong> Network split if not all nodes upgrade
              </li>
            </ul>
          </div>
        </div>

        {/* Recent Hard Forks */}
        <div className="glass-dark p-6 rounded-xl mb-6">
          <h4 className="text-lg font-bold text-red-400 mb-4">
            Major Ethereum Hard Forks (2020-2024)
          </h4>

          <div className="space-y-3">
            {[
              {
                name: "Berlin",
                date: "April 2021",
                eips: "EIP-2929, EIP-2930",
                changes: "Gas cost adjustments, transaction types",
              },
              {
                name: "London",
                date: "August 2021",
                eips: "EIP-1559, EIP-3529",
                changes:
                  "Fee market reform, base fee burning, reduced gas refunds",
              },
              {
                name: "The Merge",
                date: "September 2022",
                eips: "Paris Upgrade",
                changes: "PoW → PoS transition, 99.95% energy reduction",
              },
              {
                name: "Shanghai/Capella",
                date: "April 2023",
                eips: "EIP-4895",
                changes: "Staking withdrawals enabled",
              },
              {
                name: "Dencun",
                date: "March 2024",
                eips: "EIP-4844 (Proto-Danksharding)",
                changes: "Blob transactions for L2 data availability",
              },
            ].map((fork, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <h6 className="font-bold text-red-400">{fork.name}</h6>
                  <span className="text-xs text-gray-500">{fork.date}</span>
                </div>
                <p className="text-xs text-gray-400 mb-1">
                  <strong>EIPs:</strong> {fork.eips}
                </p>
                <p className="text-xs text-gray-300">{fork.changes}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Reorg Protection */}
        <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
          <h5 className="text-sm font-bold text-red-400 mb-3">
            🛡️ Reorganization (Reorg) Protection
          </h5>
          <div className="space-y-2 text-xs text-gray-400">
            <p>
              <strong>Short Reorgs (1-2 blocks):</strong> Common due to network
              latency. Unfinalized blocks can be reorganized.
            </p>
            <p>
              <strong>Deep Reorgs (Finalized blocks):</strong> Economically
              impossible. Requires {">"}2/3 of validators to lose their entire
              stake (~$47B+).
            </p>
            <p>
              <strong>Recommendation:</strong> Wait for finality (~13 minutes)
              for large/irreversible transactions.
            </p>
            <p>
              <strong>Exchange Deposits:</strong> Most exchanges require 32-64
              confirmations (~6-13 minutes).
            </p>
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
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          animate={{
            scale: [1, 1.5, 1],
            x: [-50, 50, -50],
            y: [-50, 50, -50],
          }}
          transition={{
            duration: 20,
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
            <Network className="w-12 h-12 text-green-400" />
            <h1 className="text-5xl font-black gradient-text">
              Network & Consensus
            </h1>
          </div>
          <p className="text-xl text-gray-400">
            Decentralized coordination at planetary scale
          </p>
        </motion.div>

        {/* View Selector */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          {views.map((view) => (
            <motion.button
              key={view.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveView(view.id)}
              className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${
                activeView === view.id
                  ? `bg-gradient-to-r from-${view.color}-600 to-${view.color}-400 text-white shadow-lg`
                  : "glass-dark text-gray-400 hover:text-white"
              }`}
            >
              <view.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{view.title}</span>
            </motion.button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeView === "network" && renderNetworkArchitecture()}
            {activeView === "consensus" && renderConsensusMechanisms()}
            {activeView === "validators" && renderValidatorEconomics()}
            {activeView === "finality" && renderFinalityForks()}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default NetworkConsensus;
