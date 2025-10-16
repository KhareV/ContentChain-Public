import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { ethers } from "ethers";
import { motion } from "framer-motion";
import { getIpfsUrl } from "../utils/ipfs";
import { formatEther } from "../utils/formatters";

// Hooks
import {
  useUserProfileData,
  useProfileExists,
  useCreatorStatsData,
  useConsumerStatsData,
  useFollowersList,
  useFollowingList,
  useFollowCreator,
  useUnfollowCreator,
  useIsFollowing,
  getUserRoleName,
  getReputationLevel,
} from "../hooks/useUserProfile";
import { useCreatorTokens, useContentMetadata } from "../hooks/useContentNFT";
import {
  useCreatorVerification,
  getVerificationBadge,
} from "../hooks/useContentVerification";
import { useCreatorRating, ratingToStars } from "../hooks/useReviewSystem";
import { useNotificationStore } from "../hooks/useNotificationStore";

const Profile = () => {
  const { address: urlAddress } = useParams();
  const navigate = useNavigate();
  const { address: connectedAddress } = useAccount();
  const addNotification = useNotificationStore(
    (state) => state.addNotification
  );

  const [activeTab, setActiveTab] = useState("content");

  // Determine which address to show
  const profileAddress = urlAddress || connectedAddress;
  const isOwnProfile =
    profileAddress?.toLowerCase() === connectedAddress?.toLowerCase();

  // Check if profile exists first
  const { exists: profileExists, isLoading: checkingExists } =
    useProfileExists(profileAddress);

  // Fetch profile data
  const { profile, isLoading: profileLoading } =
    useUserProfileData(profileAddress);
  const { stats: creatorStats } = useCreatorStatsData(profileAddress);
  const { stats: consumerStats } = useConsumerStatsData(profileAddress);
  const { followers } = useFollowersList(profileAddress);
  const { following } = useFollowingList(profileAddress);
  const { tokens } = useCreatorTokens(profileAddress);
  const { verification } = useCreatorVerification(profileAddress);
  const { rating: creatorRating } = useCreatorRating(profileAddress);

  // Debug: Log tokens
  React.useEffect(() => {
    console.log("Profile tokens:", tokens);
  }, [tokens]);

  // Follow functionality
  const { isFollowing } = useIsFollowing(connectedAddress, profileAddress);
  const { followCreator, isLoading: followLoading } = useFollowCreator();
  const { unfollowCreator, isLoading: unfollowLoading } = useUnfollowCreator();

  const handleFollowToggle = async () => {
    try {
      if (isFollowing) {
        await unfollowCreator({ args: [profileAddress] });
        addNotification("Unfollowed successfully", "success");
      } else {
        await followCreator({ args: [profileAddress] });
        addNotification("Following successfully", "success");
      }
    } catch (error) {
      console.error("Follow error:", error);
      addNotification("Failed to update follow status", "error");
    }
  };

  if (checkingExists || profileLoading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
        <p className="mt-4 text-gray-400">Loading profile...</p>
      </div>
    );
  }

  if (!profileExists || !profile) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
        <p className="text-gray-400 mb-6">
          {isOwnProfile
            ? "You need to create a profile first"
            : "This user hasn't created a profile yet."}
        </p>
        {isOwnProfile && (
          <button
            onClick={() => navigate("/create-profile")}
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg transition"
          >
            Create Your Profile
          </button>
        )}
      </div>
    );
  }

  const reputationLevel = getReputationLevel(
    creatorStats?.reputationScore || 500
  );
  const verificationBadge = getVerificationBadge(verification?.level || 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mx-auto px-4 py-8"
    >
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-2xl p-8 mb-8 backdrop-blur-sm border border-purple-500/20">
        {/* Banner */}
        {profile.bannerImageHash && (
          <div className="h-48 mb-6 rounded-xl overflow-hidden">
            <img
              src={getIpfsUrl(profile.bannerImageHash)}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6">
          {/* Profile Image */}
          <div className="flex-shrink-0">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-purple-500">
              {profile.profileImageHash ? (
                <img
                  src={getIpfsUrl(profile.profileImageHash)}
                  alt={profile.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-4xl font-bold">
                  {profile.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-grow">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{profile.username}</h1>
              {verificationBadge && (
                <span
                  className="text-2xl"
                  title={`${verification.level} Verified`}
                >
                  {verificationBadge}
                </span>
              )}
              <span
                className={`px-3 py-1 rounded-full text-sm bg-${reputationLevel.color}-500/20 text-${reputationLevel.color}-300`}
              >
                {reputationLevel.level}
              </span>
            </div>

            <p className="text-gray-400 text-sm mb-2">
              {getUserRoleName(profile.role)} • Member since{" "}
              {new Date(Number(profile.createdAt) * 1000).toLocaleDateString()}
            </p>

            <p className="text-gray-300 mb-4">{profile.bio}</p>

            {/* Social Links */}
            <div className="flex flex-wrap gap-4 mb-4">
              {profile.websiteUrl && (
                <a
                  href={profile.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 flex items-center gap-2"
                >
                  🌐 Website
                </a>
              )}
              {profile.twitterHandle && (
                <a
                  href={`https://twitter.com/${profile.twitterHandle.replace(
                    "@",
                    ""
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 flex items-center gap-2"
                >
                  🐦 Twitter
                </a>
              )}
              {profile.discordHandle && (
                <span className="text-indigo-400 flex items-center gap-2">
                  💬 {profile.discordHandle}
                </span>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6">
              <div>
                <span className="text-2xl font-bold text-purple-400">
                  {tokens?.length || 0}
                </span>
                <p className="text-gray-400 text-sm">Content</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-blue-400">
                  {followers?.length || 0}
                </span>
                <p className="text-gray-400 text-sm">Followers</p>
              </div>
              <div>
                <span className="text-2xl font-bold text-green-400">
                  {following?.length || 0}
                </span>
                <p className="text-gray-400 text-sm">Following</p>
              </div>
              {creatorRating?.totalReviews > 0 && (
                <div>
                  <span className="text-2xl font-bold text-yellow-400">
                    {ratingToStars(creatorRating.averageRating).toFixed(1)} ⭐
                  </span>
                  <p className="text-gray-400 text-sm">
                    {creatorRating.totalReviews.toString()} Reviews
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            {isOwnProfile ? (
              <>
                <button
                  onClick={() => navigate("/edit-profile")}
                  className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg transition"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="bg-gray-700 hover:bg-gray-600 px-6 py-2 rounded-lg transition"
                >
                  Dashboard
                </button>
              </>
            ) : (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading || unfollowLoading}
                className={`px-6 py-2 rounded-lg transition ${
                  isFollowing
                    ? "bg-gray-700 hover:bg-gray-600"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {followLoading || unfollowLoading
                  ? "..."
                  : isFollowing
                  ? "Following"
                  : "Follow"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-700">
        {["content", "followers", "following", "stats"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-semibold transition ${
              activeTab === tab
                ? "text-purple-400 border-b-2 border-purple-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "content" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tokens && tokens.length > 0 ? (
              tokens.map((tokenId) => (
                <ContentCard
                  key={tokenId.toString()}
                  tokenId={tokenId.toString()}
                />
              ))
            ) : (
              <p className="text-gray-400 col-span-full text-center py-12">
                No content yet
              </p>
            )}
          </div>
        )}

        {activeTab === "followers" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {followers && followers.length > 0 ? (
              followers.map((follower) => (
                <UserCard key={follower} address={follower} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full text-center py-12">
                No followers yet
              </p>
            )}
          </div>
        )}

        {activeTab === "following" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {following && following.length > 0 ? (
              following.map((followed) => (
                <UserCard key={followed} address={followed} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full text-center py-12">
                Not following anyone yet
              </p>
            )}
          </div>
        )}

        {activeTab === "stats" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Total Sales"
              value={creatorStats?.totalSales?.toString() || "0"}
              icon="💰"
            />
            <StatCard
              title="Total Earnings"
              value={`${ethers.utils.formatEther(
                creatorStats?.totalEarnings || "0"
              )} ETH`}
              icon="💎"
            />
            <StatCard
              title="Licenses Sold"
              value={creatorStats?.totalLicensesSold?.toString() || "0"}
              icon="📄"
            />
            <StatCard
              title="Reputation Score"
              value={`${
                creatorStats?.reputationScore?.toString() || "500"
              }/1000`}
              icon="⭐"
            />
            <StatCard
              title="Total Purchases"
              value={consumerStats?.totalPurchases?.toString() || "0"}
              icon="🛒"
            />
            <StatCard
              title="Total Spent"
              value={`${ethers.utils.formatEther(
                consumerStats?.totalSpent || "0"
              )} ETH`}
              icon="💸"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Helper Components
const ContentCard = ({ tokenId }) => {
  const navigate = useNavigate();
  const { metadata, isLoading } = useContentMetadata(tokenId);

  if (isLoading) {
    return (
      <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700 animate-pulse">
        <div className="aspect-video bg-gray-700"></div>
        <div className="p-4">
          <div className="h-4 bg-gray-700 rounded mb-2"></div>
          <div className="h-3 bg-gray-700 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!metadata) {
    return null;
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      onClick={() => navigate(`/content/${tokenId}`)}
      className="bg-gray-800/50 rounded-xl overflow-hidden cursor-pointer hover:bg-gray-800 transition border border-gray-700 hover:border-purple-500/50 group"
    >
      {/* Image */}
      <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900">
        <img
          src={getIpfsUrl(metadata.contentHash)}
          alt={metadata.category}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/400x225?text=Content";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Category Badge */}
        {metadata.category && (
          <div className="absolute top-3 left-3 px-3 py-1 bg-purple-600/90 text-white text-xs font-bold rounded-full">
            {metadata.category}
          </div>
        )}

        {/* Listed Badge */}
        {metadata.isListed && (
          <div className="absolute top-3 right-3 px-3 py-1 bg-green-600/90 text-white text-xs font-bold rounded-full">
            Listed
          </div>
        )}
      </div>

      {/* Content Info */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Token #{tokenId}</span>
          <span className="text-sm font-bold text-purple-400">
            {metadata.price ? `${formatEther(metadata.price)} ETH` : "N/A"}
          </span>
        </div>
        {metadata.totalSales > 0 && (
          <p className="text-xs text-gray-500">
            {metadata.totalSales.toString()}{" "}
            {metadata.totalSales === 1 ? "sale" : "sales"}
          </p>
        )}
      </div>
    </motion.div>
  );
};

const UserCard = ({ address }) => {
  const navigate = useNavigate();
  const { profile } = useUserProfileData(address);

  return (
    <div
      onClick={() => navigate(`/profile/${address}`)}
      className="bg-gray-800/50 rounded-lg p-4 cursor-pointer hover:bg-gray-800 transition border border-gray-700 flex items-center gap-3"
    >
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
        {profile?.username?.charAt(0).toUpperCase() || "?"}
      </div>
      <div>
        <p className="font-semibold">{profile?.username || "Anonymous"}</p>
        <p className="text-sm text-gray-400">
          {address.slice(0, 6)}...{address.slice(-4)}
        </p>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }) => (
  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
    <div className="text-3xl mb-2">{icon}</div>
    <p className="text-gray-400 text-sm mb-1">{title}</p>
    <p className="text-2xl font-bold text-purple-400">{value}</p>
  </div>
);

export default Profile;
