import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Shield,
  Cloud,
  Zap,
  DollarSign,
  Upload,
  ShoppingBag,
  TrendingUp,
  Sparkles,
  Lock,
  Globe,
} from "lucide-react";

const Home = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 300], [0, 100]);
  const y2 = useTransform(scrollY, [0, 300], [0, -100]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const features = [
    {
      icon: Shield,
      title: "Blockchain Licensing",
      description:
        "Secure, immutable license records stored on Ethereum blockchain",
      gradient: "from-blue-500 to-cyan-500",
      glowColor: "rgba(34, 211, 238, 0.5)",
    },
    {
      icon: Cloud,
      title: "IPFS Storage",
      description:
        "Decentralized content storage ensuring permanent availability",
      gradient: "from-purple-500 to-pink-500",
      glowColor: "rgba(168, 85, 247, 0.5)",
    },
    {
      icon: Zap,
      title: "Instant Payments",
      description:
        "Get paid instantly with automated smart contract distribution",
      gradient: "from-green-500 to-emerald-500",
      glowColor: "rgba(34, 197, 94, 0.5)",
    },
    {
      icon: DollarSign,
      title: "Creator Control",
      description: "You set prices, license types, and maintain full ownership",
      gradient: "from-orange-500 to-red-500",
      glowColor: "rgba(251, 146, 60, 0.5)",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Upload,
      title: "Upload Your Content",
      description:
        "Upload images, videos, documents or any digital content to IPFS",
      color: "purple",
    },
    {
      number: "02",
      icon: ShoppingBag,
      title: "List on Marketplace",
      description:
        "Set your price and license type, then publish to the marketplace",
      color: "pink",
    },
    {
      number: "03",
      icon: TrendingUp,
      title: "Earn Revenue",
      description: "Receive payments instantly when buyers purchase licenses",
      color: "cyan",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen relative overflow-hidden"
    >
      {/* Animated Cursor Follower */}
      <motion.div
        className="fixed w-96 h-96 rounded-full pointer-events-none z-0 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)",
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
        animate={{
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
        transition={{
          type: "spring",
          damping: 30,
          stiffness: 200,
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-32 px-4 sm:px-6 lg:px-8">
        {/* Enhanced Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            style={{ y: y1 }}
            className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"
          ></motion.div>
          <motion.div
            style={{ y: y2 }}
            className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"
            transition={{ delay: 1 }}
          ></motion.div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>

          {/* Grid Pattern Overlay */}
          <div className="absolute inset-0 grid-pattern opacity-30"></div>
        </div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, type: "spring", stiffness: 50 }}
            className="text-center max-w-5xl mx-auto"
          >
            {/* Floating Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 border border-purple-500/30"
            >
              <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
              <span className="text-sm font-semibold gradient-text">
                Powered by Ethereum & IPFS
              </span>
            </motion.div>

            <motion.h1
              className="text-6xl sm:text-7xl lg:text-8xl font-black mb-8 leading-tight"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <span className="holographic block mb-2">Decentralize</span>
              <span className="gradient-text block mb-2">Your Content,</span>
              <span className="text-white block">Maximize Earnings</span>
            </motion.h1>

            <motion.p
              className="text-xl sm:text-2xl lg:text-3xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              The world's first{" "}
              <span className="text-purple-400 font-bold">
                blockchain-powered
              </span>{" "}
              content licensing platform. Upload, license, and earn with{" "}
              <span className="text-pink-400 font-bold">
                complete ownership
              </span>
              .
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-6 justify-center items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Link to="/marketplace">
                <motion.button
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative px-10 py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 text-white font-bold rounded-2xl shadow-2xl overflow-hidden text-lg"
                  style={{ boxShadow: "0 0 50px rgba(168, 85, 247, 0.5)" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center gap-3">
                    Get Started
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </span>
                </motion.button>
              </Link>
              <Link to="/marketplace">
                <motion.button
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-10 py-5 glass-card text-white font-bold rounded-2xl border-2 border-white/20 hover:border-purple-400/50 transition-all duration-300 text-lg group"
                >
                  <span className="flex items-center gap-2">
                    View Marketplace
                    <Globe className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  </span>
                </motion.button>
              </Link>
            </motion.div>

            {/* Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="mt-20 grid grid-cols-3 gap-8 max-w-3xl mx-auto"
            >
              {[
                { value: "10K+", label: "Creators" },
                { value: "$5M+", label: "Earnings" },
                { value: "50K+", label: "Licenses" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="glass-card p-6 rounded-xl border border-purple-500/20"
                >
                  <div className="text-3xl sm:text-4xl font-black gradient-text mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-400 font-semibold uppercase tracking-wider">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative">
        {/* Dot Pattern Background */}
        <div className="absolute inset-0 dot-pattern opacity-20"></div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-block mb-4"
            >
              <Sparkles className="w-12 h-12 text-yellow-400 mx-auto animate-pulse" />
            </motion.div>
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 gradient-text">
              Why Choose ContentChain?
            </h2>
            <p className="text-xl sm:text-2xl text-gray-400 max-w-3xl mx-auto">
              Built on cutting-edge{" "}
              <span className="text-purple-400 font-bold">Web3 technology</span>{" "}
              to empower creators
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{
                    y: -15,
                    scale: 1.05,
                    transition: { type: "spring", stiffness: 300 },
                  }}
                  className="relative group cursor-pointer"
                >
                  {/* Glow Effect */}
                  <motion.div
                    className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"
                    style={{
                      background: `radial-gradient(circle at center, ${feature.glowColor} 0%, transparent 70%)`,
                    }}
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                  ></motion.div>

                  {/* Card */}
                  <div className="relative glass-card rounded-3xl p-8 border-2 border-purple-500/20 group-hover:border-purple-500/50 transition-all duration-500 h-full">
                    {/* Animated Icon Container */}
                    <motion.div
                      className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 relative overflow-hidden`}
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.8 }}
                    >
                      <div className="absolute inset-0 bg-white/20 group-hover:bg-white/30 transition-colors"></div>
                      <Icon className="w-10 h-10 text-white relative z-10" />

                      {/* Shine Effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                      ></motion.div>
                    </motion.div>

                    <h3 className="text-2xl font-black text-white mb-4 group-hover:text-purple-300 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                      {feature.description}
                    </p>

                    {/* Corner Accent */}
                    <div
                      className={`absolute top-4 right-4 w-2 h-2 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                    ></div>
                    <div
                      className={`absolute bottom-4 left-4 w-2 h-2 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}
                    ></div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-pink-900/20"></div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 gradient-text-alt">
              How It Works
            </h2>
            <p className="text-xl sm:text-2xl text-gray-400 max-w-3xl mx-auto">
              Three simple steps to start{" "}
              <span className="text-pink-400 font-bold">earning</span> from your
              content
            </p>
          </motion.div>

          <div className="relative max-w-6xl mx-auto">
            {/* Connection Lines */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 opacity-20 -translate-y-1/2"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const colors = {
                  purple: {
                    from: "from-purple-600",
                    to: "to-purple-400",
                    glow: "rgba(168, 85, 247, 0.5)",
                  },
                  pink: {
                    from: "from-pink-600",
                    to: "to-pink-400",
                    glow: "rgba(236, 72, 153, 0.5)",
                  },
                  cyan: {
                    from: "from-cyan-600",
                    to: "to-cyan-400",
                    glow: "rgba(34, 211, 238, 0.5)",
                  },
                };
                const color = colors[step.color];

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      delay: index * 0.2,
                      type: "spring",
                      stiffness: 100,
                    }}
                    whileHover={{ y: -10 }}
                    className="relative text-center group"
                  >
                    {/* Step Number - Huge Background */}
                    <motion.div
                      className="absolute -top-10 left-1/2 -translate-x-1/2 text-[200px] font-black opacity-5 select-none pointer-events-none"
                      style={{
                        background: `linear-gradient(135deg, ${color.glow} 0%, transparent 100%)`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      {step.number}
                    </motion.div>

                    {/* Icon Container */}
                    <motion.div
                      className="relative z-10 mb-8"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400 }}
                    >
                      {/* Animated Glow Ring */}
                      <motion.div
                        className={`w-32 h-32 mx-auto rounded-full bg-gradient-to-br ${color.from} ${color.to} p-1 relative`}
                        animate={{
                          boxShadow: [
                            `0 0 20px ${color.glow}`,
                            `0 0 60px ${color.glow}`,
                            `0 0 20px ${color.glow}`,
                          ],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center">
                          <Icon className="w-14 h-14 text-white" />
                        </div>

                        {/* Orbiting Dot */}
                        <motion.div
                          className={`absolute top-0 left-1/2 w-4 h-4 rounded-full bg-gradient-to-r ${color.from} ${color.to}`}
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "0 64px" }}
                        ></motion.div>
                      </motion.div>
                    </motion.div>

                    {/* Content */}
                    <h3 className="text-2xl sm:text-3xl font-black text-white mb-4 group-hover:text-purple-300 transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-gray-400 text-lg leading-relaxed group-hover:text-gray-300 transition-colors">
                      {step.description}
                    </p>

                    {/* Decorative Elements */}
                    <motion.div
                      className={`absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r ${color.from} ${color.to} rounded-full opacity-0 group-hover:opacity-100 transition-opacity`}
                    ></motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Animated Background Blobs */}
        <div className="absolute inset-0">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute top-0 left-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          ></motion.div>
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, -90, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute bottom-0 right-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"
          ></motion.div>
        </div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-3xl p-16 sm:p-20 text-center overflow-hidden glass-card border-2 border-purple-500/30"
          >
            {/* Animated Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 animate-gradient"></div>

            {/* Lock Icon with Pulse */}
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
              className="absolute top-10 left-10 opacity-10"
            >
              <Lock className="w-32 h-32" />
            </motion.div>

            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                className="inline-block mb-6"
              >
                <Zap className="w-16 h-16 text-yellow-400 mx-auto animate-pulse" />
              </motion.div>

              <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8">
                Ready to <span className="gradient-text">Start Earning</span>?
              </h2>
              <p className="text-xl sm:text-2xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed">
                Join{" "}
                <span className="font-black text-purple-300">
                  thousands of creators
                </span>{" "}
                already monetizing their content on ContentChain
              </p>

              <Link to="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.08, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative px-12 py-6 bg-white text-purple-600 font-black rounded-2xl shadow-2xl overflow-hidden text-xl"
                  style={{ boxShadow: "0 20px 60px rgba(255, 255, 255, 0.3)" }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-purple-100 to-pink-100"
                    whileHover={{ scale: 1.5 }}
                    transition={{ duration: 0.4 }}
                  ></motion.div>
                  <span className="relative flex items-center gap-3">
                    Connect Wallet & Get Started
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </span>
                </motion.button>
              </Link>

              {/* Trust Indicators */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="mt-12 flex flex-wrap justify-center gap-8 items-center text-white/60 text-sm"
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  <span>Secure & Transparent</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <span>Instant Payouts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-400" />
                  <span>Full Ownership</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;
