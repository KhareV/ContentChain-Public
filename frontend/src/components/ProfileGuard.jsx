import React, { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { Loader2, User, Shield } from "lucide-react";
import { useProfileExists } from "../hooks/useUserProfile";

/**
 * ProfileGuard Component
 * Protects routes that require a user profile
 * Redirects to create-profile page if user doesn't have a profile
 * Shows loading state while checking profile status
 */
const ProfileGuard = ({ children }) => {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();
  const { exists: hasProfile, isLoading, error } = useProfileExists(address);

  // If wallet is not connected, redirect to home
  if (!isConnected) {
    return <Navigate to="/" replace />;
  }

  // Show loading state while checking profile
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-6"
          >
            <Loader2 className="w-16 h-16 text-purple-400" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Checking Profile...
          </h2>
          <p className="text-gray-400">
            Please wait while we verify your account
          </p>
        </motion.div>
      </div>
    );
  }

  // If error checking profile, show error and redirect to home
  if (error) {
    console.error("Profile check error:", error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-gray-800/50 backdrop-blur-lg rounded-2xl border border-red-500/30 p-8 text-center"
        >
          <Shield className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Error Checking Profile
          </h2>
          <p className="text-gray-400 mb-6">
            We encountered an error while checking your profile. Please try
            again later.
          </p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
          >
            Go to Home
          </button>
        </motion.div>
      </div>
    );
  }

  // If user doesn't have a profile, show prompt to create one
  if (!hasProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-gray-800/50 backdrop-blur-lg rounded-2xl border border-purple-500/30 p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <User className="w-10 h-10 text-white" />
          </motion.div>

          <h2 className="text-3xl font-bold text-white mb-3">
            Profile Required
          </h2>
          <p className="text-gray-400 mb-2">
            You need to create a profile to access this feature. Your profile
            helps you manage your content, licenses, and transactions.
          </p>
          <p className="text-sm text-purple-400 mb-6">
            Already created a profile? Try refreshing the page.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all text-white shadow-lg shadow-blue-500/50"
            >
              🔄 Refresh Page
            </button>
            <button
              onClick={() => navigate("/create-profile")}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all text-white shadow-lg shadow-purple-500/50"
            >
              Create Profile Now
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full px-6 py-3 bg-gray-700/50 rounded-xl font-semibold hover:bg-gray-700/70 transition-all text-gray-300"
            >
              Go Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // User has a profile, render the protected content
  return <>{children}</>;
};

export default ProfileGuard;
