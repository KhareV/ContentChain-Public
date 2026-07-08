import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import {
  Menu,
  X,
  Zap,
  Sparkles,
  User,
  Settings,
  LogOut,
  Award,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import { useProfileExists, useProfileDetails } from "../hooks/useUserProfile";
import { getIpfsUrl } from "../utils/ipfs";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 100], [0.95, 1]);

  const { exists: hasProfile } = useProfileExists(address);
  const { profile } = useProfileDetails(address);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuOpen && !event.target.closest(".profile-menu-container")) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "My Licenses", path: "/my-licenses" },
    { name: "Dashboard", path: "/dashboard" },
    { name: "Analytics", path: "/analytics" },
    { name: "Transactions", path: "/transactions" },
  ];

  const learnLinks = [
    { name: "Blockchain Basics", path: "/learn/blockchain-basics" },
    { name: "Transaction Lifecycle", path: "/learn/transaction-lifecycle" },
    {
      name: "🎯 Interactive Simulation",
      path: "/learn/blockchain-visualization",
    },
    {
      name: "🔥 Live Blockchain Data",
      path: "/learn/comprehensive-lifecycle",
    },
    {
      name: "📊 Performance Comparison",
      path: "/learn/blockchain-comparison",
    },
    {
      name: "⛓️ Live Blockchain Chain",
      path: "/learn/live-blockchain-chain",
    },
  ];

  const [learnMenuOpen, setLearnMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <motion.header
      className={`sticky top-0 z-50 backdrop-blur-2xl border-b transition-all duration-500 ${
        scrolled
          ? "bg-gradient-to-r from-purple-900/98 via-indigo-900/98 to-purple-900/98 border-purple-500/30 shadow-2xl shadow-purple-500/20"
          : "bg-gradient-to-r from-purple-900/95 via-indigo-900/95 to-purple-900/95 border-purple-500/20 shadow-lg"
      }`}
      style={{ opacity: headerOpacity }}
    >
      {/* Animated Top Border */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent"
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ backgroundSize: "200% 100%" }}
      />

      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-2">
          {/* Enhanced Logo */}
          <Link
            to="/"
            className="flex items-center space-x-3 group relative z-10"
          >
            <motion.div
              className="relative"
              whileHover={{ scale: 1.1, rotate: 180 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Zap className="w-10 h-10 text-purple-400 group-hover:text-purple-300 transition-colors relative z-10" />
              <motion.div
                className="absolute inset-0 bg-purple-400 rounded-full blur-xl opacity-50 group-hover:opacity-100"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              ></motion.div>
              <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-yellow-400 animate-pulse" />
            </motion.div>
            <div className="flex flex-col">
              <motion.span
                className="text-2xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                style={{ backgroundSize: "200% auto" }}
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                ContentChain
              </motion.span>
              <span className="text-xs text-purple-300/70 font-semibold tracking-wider">
                Web3 Licensing
              </span>
            </div>
          </Link>

          {/* Enhanced Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} className="relative">
                <motion.div
                  className={`px-5 py-2.5 text-sm font-bold transition-all duration-300 rounded-xl ${
                    isActive(link.path)
                      ? "text-white"
                      : "text-gray-300 hover:text-white"
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {link.name}
                  {isActive(link.path) && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-xl -z-10 shadow-lg shadow-purple-500/50"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      style={{ backgroundSize: "200% auto" }}
                      animate={{
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                      }}
                    />
                  )}
                  {!isActive(link.path) && (
                    <motion.div className="absolute inset-0 bg-white/5 rounded-xl -z-10 opacity-0 hover:opacity-100 transition-opacity" />
                  )}
                </motion.div>
              </Link>
            ))}

            {/* Learn Dropdown */}
            <div className="relative">
              <Link to="/learn">
                <motion.button
                  onMouseEnter={() => setLearnMenuOpen(true)}
                  className="px-5 py-2.5 text-sm font-bold text-gray-300 hover:text-white transition-all duration-300 rounded-xl relative"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Learn 📚
                  <motion.div className="absolute inset-0 bg-white/5 rounded-xl -z-10 opacity-0 hover:opacity-100 transition-opacity" />
                </motion.button>
              </Link>

              <AnimatePresence>
                {learnMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    onMouseLeave={() => setLearnMenuOpen(false)}
                    className="absolute top-full right-0 mt-2 w-64 bg-gray-900/98 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-2xl shadow-purple-500/20 overflow-hidden z-50"
                  >
                    <div className="p-2">
                      {learnLinks.map((link, index) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setLearnMenuOpen(false)}
                          className="block"
                        >
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`px-4 py-3 rounded-xl transition-all ${
                              isActive(link.path)
                                ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                                : "text-gray-300 hover:bg-purple-800/30 hover:text-white"
                            }`}
                            whileHover={{ x: 4 }}
                          >
                            {link.name}
                          </motion.div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Enhanced Connect Button Container */}
          <div className="hidden md:flex items-center gap-4">
            {/* Profile Menu - Show only if connected and has profile */}
            {isConnected && hasProfile && (
              <div className="relative profile-menu-container">
                <motion.button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-800/30 border border-purple-500/30 hover:border-purple-500/60 transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                    {profile?.profileImageHash ? (
                      <img
                        src={getIpfsUrl(profile.profileImageHash)}
                        alt="Profile"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {profile?.username ||
                      `${address?.slice(0, 6)}...${address?.slice(-4)}`}
                  </span>
                </motion.button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-56 bg-gray-900 border border-purple-500/30 rounded-xl shadow-2xl overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-purple-500/20 bg-purple-900/20">
                        <p className="text-xs text-gray-400">Signed in as</p>
                        <p className="text-sm font-semibold text-white truncate">
                          {profile?.username || address}
                        </p>
                      </div>

                      <div className="py-2">
                        <Link
                          to={`/profile/${address}`}
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-purple-800/30 hover:text-white transition-colors"
                        >
                          <User className="w-4 h-4" />
                          View Profile
                        </Link>

                        <Link
                          to="/edit-profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-purple-800/30 hover:text-white transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                          Edit Profile
                        </Link>

                        <Link
                          to="/mint-nft"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-purple-800/30 hover:text-white transition-colors"
                        >
                          <Sparkles className="w-4 h-4" />
                          Mint NFT
                        </Link>

                        <Link
                          to="/verification"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-purple-800/30 hover:text-white transition-colors"
                        >
                          <Award className="w-4 h-4" />
                          Verification
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Create Profile Button - Show if connected but no profile */}
            {isConnected && !hasProfile && (
              <motion.button
                onClick={() => navigate("/create-profile")}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-sm hover:from-purple-700 hover:to-blue-700 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Create Profile
              </motion.button>
            )}

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <div className="relative">
                {/* Glow Effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-0 group-hover:opacity-50"
                  animate={{
                    opacity: [0, 0.3, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
                <ConnectButton chainStatus="icon" showBalance={false} />
              </div>
            </motion.div>
          </div>

          {/* Enhanced Mobile Menu Button */}
          <motion.button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-3 rounded-xl glass-card border border-purple-500/30 hover:border-purple-500/60 transition-all"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {mobileMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="w-6 h-6 text-purple-300" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="w-6 h-6 text-purple-300" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Enhanced Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden overflow-hidden"
            >
              <motion.div
                className="py-6 space-y-2 glass-card border-t border-purple-500/20 mt-2 rounded-b-2xl"
                initial={{ y: -20 }}
                animate={{ y: 0 }}
              >
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block px-5 py-3 rounded-xl font-bold transition-all ${
                        isActive(link.path)
                          ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50"
                          : "text-gray-300 hover:bg-purple-800/30 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{link.name}</span>
                        {isActive(link.path) && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 bg-white rounded-full"
                          />
                        )}
                      </div>
                    </Link>
                  </motion.div>
                ))}

                {/* Learn Section for Mobile */}
                <div className="px-5 pt-4 mt-4 border-t border-purple-500/20">
                  <p className="text-xs text-purple-300 font-bold uppercase tracking-wider mb-2">
                    📚 Learn Blockchain
                  </p>
                  {learnLinks.map((link, index) => (
                    <motion.div
                      key={link.path}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (navLinks.length + index) * 0.1 }}
                    >
                      <Link
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block px-4 py-2.5 rounded-xl font-semibold transition-all text-sm ${
                          isActive(link.path)
                            ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                            : "text-gray-400 hover:bg-purple-800/20 hover:text-white"
                        }`}
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  ))}
                </div>

                {/* Profile Links for Mobile - Show if connected and has profile */}
                {isConnected && hasProfile && (
                  <div className="px-5 pt-4 mt-4 border-t border-purple-500/20 space-y-2">
                    <Link
                      to={`/profile/${address}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-purple-800/30 hover:text-white transition-all font-semibold"
                    >
                      <User className="w-5 h-5" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/edit-profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-purple-800/30 hover:text-white transition-all font-semibold"
                    >
                      <Settings className="w-5 h-5" />
                      <span>Settings</span>
                    </Link>
                    <Link
                      to="/mint-nft"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-purple-800/30 hover:text-white transition-all font-semibold"
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>Mint NFT</span>
                    </Link>
                    <Link
                      to="/verification"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-purple-800/30 hover:text-white transition-all font-semibold"
                    >
                      <Award className="w-5 h-5" />
                      <span>Verification</span>
                    </Link>
                  </div>
                )}

                {/* Create Profile Button - Show if connected but no profile */}
                {isConnected && !hasProfile && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="px-5 pt-4 mt-4 border-t border-purple-500/20"
                  >
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate("/create-profile");
                      }}
                      className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all text-white"
                    >
                      Create Profile
                    </button>
                  </motion.div>
                )}

                <motion.div
                  className="px-5 pt-4 border-t border-purple-500/20 mt-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <ConnectButton chainStatus="icon" showBalance={false} />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
};

export default Header;
