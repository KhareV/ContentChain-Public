import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// Components
import Header from "./components/Header";
import Footer from "./components/Footer";
import NotificationContainer from "./components/NotificationContainer";
import ProfileGuard from "./components/ProfileGuard";
import NetworkChecker from "./components/NetworkChecker";

// Hooks
import { useContentCategories } from "./hooks/useContentCategories";
import { BlockchainDataProvider } from "./hooks/useBlockchainData";

// Pages
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import CreatorDashboard from "./pages/CreatorDashboard";
import Analytics from "./pages/Analytics";
import MyLicenses from "./pages/MyLicenses";
import ContentDetails from "./pages/ContentDetails";
import TransactionHistory from "./pages/TransactionHistory";
import Profile from "./pages/Profile";
import CreateProfile from "./pages/CreateProfile";
import EditProfile from "./pages/EditProfile";
import MintNFT from "./pages/MintNFT";
import Reviews from "./pages/Reviews";
import Verification from "./pages/Verification";

// Learn Pages
import LearnHome from "./pages/learn/index";
import BlockchainBasics from "./pages/learn/BlockchainBasics";
import TransactionLifecycle from "./pages/learn/TransactionLifecycle";
import BlockchainVisualization from "./pages/learn/BlockchainVisualization";
import ComprehensiveBlockchainLifecycle from "./pages/learn/ComprehensiveBlockchainLifecycle";
import BlockchainComparison from "./pages/learn/BlockchainComparison";
import LiveBlockchainChain from "./pages/learn/LiveBlockchainChain";

function AnimatedRoutes() {
  const location = useLocation();

  // Sync content categories
  useContentCategories();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/marketplace" element={<Marketplace />} />

        {/* Protected Routes - Require Profile */}
        <Route
          path="/dashboard"
          element={
            <ProfileGuard>
              <CreatorDashboard />
            </ProfileGuard>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProfileGuard>
              <Analytics />
            </ProfileGuard>
          }
        />
        <Route
          path="/my-licenses"
          element={
            <ProfileGuard>
              <MyLicenses />
            </ProfileGuard>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProfileGuard>
              <TransactionHistory />
            </ProfileGuard>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <ProfileGuard>
              <EditProfile />
            </ProfileGuard>
          }
        />
        <Route
          path="/mint-nft"
          element={
            <ProfileGuard>
              <MintNFT />
            </ProfileGuard>
          }
        />

        {/* Public Routes */}
        <Route path="/content/:id" element={<ContentDetails />} />
        <Route path="/profile/:address" element={<Profile />} />
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route path="/reviews/:contentId" element={<Reviews />} />
        <Route path="/verification" element={<Verification />} />

        {/* Learn/Educational Routes - Wrapped with BlockchainDataProvider */}
        <Route
          path="/learn/*"
          element={
            <BlockchainDataProvider>
              <Routes>
                <Route index element={<LearnHome />} />
                <Route
                  path="blockchain-basics"
                  element={<BlockchainBasics />}
                />
                <Route
                  path="transaction-lifecycle"
                  element={<TransactionLifecycle />}
                />

                <Route
                  path="blockchain-visualization"
                  element={<BlockchainVisualization />}
                />

                <Route
                  path="comprehensive-lifecycle"
                  element={<ComprehensiveBlockchainLifecycle />}
                />
                <Route
                  path="blockchain-comparison"
                  element={<BlockchainComparison />}
                />
                <Route
                  path="live-blockchain-chain"
                  element={<LiveBlockchainChain />}
                />
              </Routes>
            </BlockchainDataProvider>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white flex flex-col">
        <Header />
        <NetworkChecker />
        <main className="flex-grow">
          <AnimatedRoutes />
        </main>
        <Footer />
        <NotificationContainer />
      </div>
    </Router>
  );
}

export default App;
