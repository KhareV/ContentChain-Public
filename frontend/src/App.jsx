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

// Hooks
import { useContentCategories } from "./hooks/useContentCategories";

// Pages
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import CreatorDashboard from "./pages/CreatorDashboard";
import Analytics from "./pages/Analytics";
import MyLicenses from "./pages/MyLicenses";
import ContentDetails from "./pages/ContentDetails";
import TransactionHistory from "./pages/TransactionHistory";

function AnimatedRoutes() {
  const location = useLocation();

  // Sync content categories
  useContentCategories();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/dashboard" element={<CreatorDashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/my-licenses" element={<MyLicenses />} />
        <Route path="/content/:id" element={<ContentDetails />} />
        <Route path="/transactions" element={<TransactionHistory />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white flex flex-col">
        <Header />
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
