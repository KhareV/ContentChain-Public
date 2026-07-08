import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { getIpfsUrl } from "../utils/ipfs";

// Hooks
import {
  useProfileDetails,
  useProfileExists,
  useUpdateProfile,
} from "../hooks/useUserProfile";
import { useNotificationStore } from "../hooks/useNotificationStore";
import { usePinata } from "../hooks/usePinata";

const EditProfile = () => {
  const navigate = useNavigate();
  const { address } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const { exists: hasProfile, isLoading: checkingProfile } =
    useProfileExists(address);
  const { profile, isLoading: loadingProfile } = useProfileDetails(address);
  const { updateProfile, isLoading: updating } = useUpdateProfile();
  const { upload: uploadToPinata } = usePinata();

  const [formData, setFormData] = useState({
    username: "",
    bio: "",
    profileImage: "",
    bannerImage: "",
    socialLinks: {
      twitter: "",
      instagram: "",
      website: "",
      discord: "",
    },
    isCreator: false,
  });

  const [imageFiles, setImageFiles] = useState({
    profile: null,
    banner: null,
  });

  const [previews, setPreviews] = useState({
    profile: "",
    banner: "",
  });

  const [isUploading, setIsUploading] = useState(false);

  // Load existing profile data
  useEffect(() => {
    if (hasProfile && profile) {
      setFormData({
        username: profile.username || "",
        bio: profile.bio || "",
        profileImage: profile.profileImage || "",
        bannerImage: profile.bannerImage || "",
        socialLinks: profile.socialLinks || {
          twitter: "",
          instagram: "",
          website: "",
          discord: "",
        },
        isCreator: profile.isCreator || false,
      });

      setPreviews({
        profile: profile.profileImage || "",
        banner: profile.bannerImage || "",
      });
    }
  }, [hasProfile, profile]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSocialLinkChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [name]: value,
      },
    }));
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setImageFiles((prev) => ({ ...prev, [type]: file }));
      setPreviews((prev) => ({
        ...prev,
        [type]: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address) {
      addNotification("Please connect your wallet", "error");
      return;
    }

    setIsUploading(true);

    try {
      let profileImageHash = formData.profileImage;
      let bannerImageHash = formData.bannerImage;

      // Upload new profile image if changed
      if (imageFiles.profile) {
        addNotification("Uploading profile image...", "info");
        const result = await uploadToPinata(imageFiles.profile, {
          uploadType: "profile",
        });
        profileImageHash = result.IpfsHash;
      }

      // Upload new banner image if changed
      if (imageFiles.banner) {
        addNotification("Uploading banner image...", "info");
        const result = await uploadToPinata(imageFiles.banner, {
          uploadType: "profile",
        });
        bannerImageHash = result.IpfsHash;
      }

      // Update profile on blockchain
      addNotification("Updating profile...", "info");
      await updateProfile({
        args: [
          formData.username,
          formData.bio,
          profileImageHash || "",
          bannerImageHash || "",
          formData.socialLinks?.website || "",
          formData.socialLinks?.twitter || "",
          formData.socialLinks?.discord || "",
        ],
      });

      addNotification("Profile updated successfully! 🎉", "success");
      navigate(`/profile/${address}`);
    } catch (error) {
      console.error("Update profile error:", error);
      addNotification(error.message || "Failed to update profile", "error");
    } finally {
      setIsUploading(false);
    }
  };

  if (!address) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Connect Wallet</h2>
        <p className="text-gray-400">
          Please connect your wallet to edit your profile
        </p>
      </div>
    );
  }

  if (checkingProfile || loadingProfile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="text-gray-400 mt-4">Loading profile...</p>
      </div>
    );
  }

  if (!hasProfile || !profile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
        <p className="text-gray-400 mb-6">You need to create a profile first</p>
        <button
          onClick={() => navigate("/create-profile")}
          className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg transition"
        >
          Create Profile
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8 max-w-4xl"
    >
      <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
        Edit Profile
      </h1>
      <p className="text-gray-400 mb-8">Update your profile information</p>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Banner Image */}
        <div>
          <label className="block text-sm font-medium mb-2">Banner Image</label>
          <div className="relative h-48 bg-gray-800 rounded-lg overflow-hidden group">
            {previews.banner ? (
              <img
                src={
                  previews.banner.startsWith("http")
                    ? previews.banner
                    : getIpfsUrl(previews.banner)
                }
                alt="Banner"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                No banner image
              </div>
            )}
            <input
              type="file"
              onChange={(e) => handleImageChange(e, "banner")}
              className="hidden"
              id="bannerImage"
              accept="image/*"
            />
            <label
              htmlFor="bannerImage"
              className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
            >
              <span className="bg-purple-600 px-4 py-2 rounded-lg font-semibold">
                Change Banner
              </span>
            </label>
          </div>
        </div>

        {/* Profile Image */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Profile Image
          </label>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gray-800 group">
              {previews.profile ? (
                <img
                  src={
                    previews.profile.startsWith("http")
                      ? previews.profile
                      : getIpfsUrl(previews.profile)
                  }
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">
                  👤
                </div>
              )}
              <input
                type="file"
                onChange={(e) => handleImageChange(e, "profile")}
                className="hidden"
                id="profileImage"
                accept="image/*"
              />
              <label
                htmlFor="profileImage"
                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              >
                <span className="text-2xl">📷</span>
              </label>
            </div>
            <div>
              <p className="text-sm text-gray-400">
                Recommended: Square image, at least 400x400px
              </p>
            </div>
          </div>
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-medium mb-2">Username *</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Your username"
            required
            minLength={3}
            maxLength={30}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.username.length}/30 characters
          </p>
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
          <p className="text-xs text-gray-500 mt-1">
            {formData.bio.length}/500 characters
          </p>
        </div>

        {/* Social Links */}
        <div>
          <label className="block text-sm font-medium mb-4">Social Links</label>
          <div className="space-y-4">
            {[
              {
                key: "twitter",
                icon: "🐦",
                label: "Twitter",
                placeholder: "https://twitter.com/username",
              },
              {
                key: "instagram",
                icon: "📷",
                label: "Instagram",
                placeholder: "https://instagram.com/username",
              },
              {
                key: "website",
                icon: "🌐",
                label: "Website",
                placeholder: "https://yourwebsite.com",
              },
              {
                key: "discord",
                icon: "💬",
                label: "Discord",
                placeholder: "username#1234",
              },
            ].map((social) => (
              <div key={social.key}>
                <label className="block text-sm text-gray-400 mb-1">
                  {social.icon} {social.label}
                </label>
                <input
                  type="text"
                  name={social.key}
                  value={formData.socialLinks[social.key]}
                  onChange={handleSocialLinkChange}
                  placeholder={social.placeholder}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Creator Status */}
        <div className="bg-gray-800/50 rounded-lg p-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isCreator"
              checked={formData.isCreator}
              onChange={handleInputChange}
              className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-purple-600 focus:ring-purple-500"
            />
            <div>
              <p className="font-semibold">Creator Account</p>
              <p className="text-sm text-gray-400">
                Enable creator features and sell content
              </p>
            </div>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate(`/profile/${address}`)}
            disabled={isUploading || updating}
            className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isUploading || updating || !formData.username}
            className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {isUploading || updating ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default EditProfile;
