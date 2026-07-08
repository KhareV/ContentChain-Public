import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";

// Hooks
import {
  useCreateProfile,
  useProfileExists,
  useUsernameAvailability,
  UserRole,
} from "../hooks/useUserProfile";
import { useNotificationStore } from "../hooks/useNotificationStore";
import { usePinata } from "../hooks/usePinata";

const CreateProfile = () => {
  const navigate = useNavigate();
  const { address } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const [formData, setFormData] = useState({
    username: "",
    bio: "",
    profileImage: null,
    role: UserRole.BOTH,
  });

  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null);

  const { exists: profileExists } = useProfileExists(address);
  const { createProfile, isLoading, isSuccess } = useCreateProfile();
  const { upload } = usePinata();

  // Check if profile already exists
  React.useEffect(() => {
    if (profileExists) {
      navigate(`/profile/${address}`);
    }
  }, [profileExists, address, navigate]);

  // Redirect after successful profile creation
  React.useEffect(() => {
    if (isSuccess) {
      addNotification("Profile created successfully!", "success");
      // Use window.location to force a refresh and update profile status
      setTimeout(() => {
        window.location.href = `/profile/${address}`;
      }, 1000);
    }
  }, [isSuccess, address]);

  // Check username availability
  const checkUsername = async (username) => {
    if (!username || username.length < 3) {
      setUsernameStatus(null);
      return;
    }

    setIsChecking(true);
    try {
      // Add API call to check username
      await new Promise((resolve) => setTimeout(resolve, 500));
      setUsernameStatus("available");
    } catch (error) {
      setUsernameStatus("taken");
    } finally {
      setIsChecking(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "username") {
      checkUsername(value);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, profileImage: file }));
      setProfileImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address) {
      addNotification("Please connect your wallet", "error");
      return;
    }

    if (formData.username.length < 3) {
      addNotification("Username must be at least 3 characters", "error");
      return;
    }

    try {
      // Upload profile image to IPFS
      let profileImageHash = "";
      if (formData.profileImage) {
        const result = await upload(formData.profileImage, {
          uploadType: "profile",
        });
        profileImageHash = result.IpfsHash;
      }

      // Create profile
      await createProfile({
        args: [
          formData.username,
          formData.bio,
          profileImageHash,
          formData.role,
        ],
      });

      addNotification("Transaction sent! Creating profile...", "info");
    } catch (error) {
      console.error("Create profile error:", error);
      addNotification(error.message || "Failed to create profile", "error");
    }
  };

  if (!address) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Connect Wallet</h2>
        <p className="text-gray-400">
          Please connect your wallet to create a profile
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8 max-w-2xl"
    >
      <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
        Create Your Profile
      </h1>
      <p className="text-gray-400 mb-8">Set up your ContentChain profile</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Image */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Profile Image
          </label>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-purple-500 flex-shrink-0">
              {profileImagePreview ? (
                <img
                  src={profileImagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-2xl font-bold">
                  {formData.username?.charAt(0).toUpperCase() || "?"}
                </div>
              )}
            </div>
            <div className="flex-grow">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="profileImage"
              />
              <label
                htmlFor="profileImage"
                className="cursor-pointer bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg inline-block transition"
              >
                Choose Image
              </label>
              <p className="text-sm text-gray-400 mt-2">
                Recommended: Square image, min 400x400px
              </p>
            </div>
          </div>
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-medium mb-2">Username *</label>
          <div className="relative">
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Enter unique username"
              required
              minLength={3}
              maxLength={30}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
            />
            {isChecking && (
              <div className="absolute right-3 top-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
              </div>
            )}
            {!isChecking && usernameStatus && (
              <div className="absolute right-3 top-3">
                {usernameStatus === "available" ? (
                  <span className="text-green-500">✓</span>
                ) : (
                  <span className="text-red-500">✗</span>
                )}
              </div>
            )}
          </div>
          {usernameStatus === "taken" && (
            <p className="text-red-500 text-sm mt-1">
              Username is already taken
            </p>
          )}
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium mb-2">I am a... *</label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: UserRole.CONSUMER, label: "Consumer", emoji: "🛒" },
              { value: UserRole.CREATOR, label: "Creator", emoji: "🎨" },
              { value: UserRole.BOTH, label: "Both", emoji: "⭐" },
            ].map((role) => (
              <button
                key={role.value}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, role: role.value }))
                }
                className={`p-4 rounded-lg border-2 transition ${
                  formData.role === role.value
                    ? "border-purple-500 bg-purple-500/20"
                    : "border-gray-700 bg-gray-800 hover:border-gray-600"
                }`}
              >
                <div className="text-3xl mb-2">{role.emoji}</div>
                <div className="font-semibold">{role.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium mb-2">Bio</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleInputChange}
            placeholder="Tell us about yourself..."
            rows={4}
            maxLength={500}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500 resize-none"
          />
          <p className="text-sm text-gray-400 mt-1">
            {formData.bio.length}/500 characters
          </p>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={
              isLoading || !formData.username || usernameStatus === "taken"
            }
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isLoading ? "Creating..." : "Create Profile"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Info Box */}
      <div className="mt-8 bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
        <p className="text-blue-300 text-sm">
          💡 <strong>Tip:</strong> Your profile is stored on-chain and will be
          visible to all users. Choose your username carefully as it cannot be
          changed easily!
        </p>
      </div>
    </motion.div>
  );
};

export default CreateProfile;
