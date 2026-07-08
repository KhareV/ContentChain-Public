import {
  useContractRead,
  useContractWrite,
  useWaitForTransaction,
} from "wagmi";

// Import after deployment
const USER_PROFILE_ADDRESS = import.meta.env.VITE_USER_PROFILE_ADDRESS || "";

let UserProfileABI = [];
try {
  const module = await import("../contracts/UserProfile.js");
  UserProfileABI = module.default.abi;
} catch (e) {
  console.warn("UserProfile ABI not found. Deploy contracts first.");
}

console.log("UserProfile Address:", USER_PROFILE_ADDRESS);

// User roles
export const UserRole = {
  CONSUMER: 0,
  CREATOR: 1,
  BOTH: 2,
};

/**
 * Hook for creating user profile
 */
export const useCreateProfile = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "createProfile",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    createProfile: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for updating user profile
 */
export const useUpdateProfileData = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "updateProfile",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    updateProfile: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for following a creator
 */
export const useFollowCreator = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "followCreator",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    followCreator: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for unfollowing a creator
 */
export const useUnfollowCreator = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "unfollowCreator",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    unfollowCreator: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for getting user profile
 * Only fetches if profile exists to avoid errors
 */
export const useUserProfileData = (userAddress) => {
  // First check if profile exists
  const { exists: profileExists } = useProfileExists(userAddress);

  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getProfile",
    args: [userAddress],
    enabled: !!userAddress && !!USER_PROFILE_ADDRESS && profileExists === true,
    watch: true,
  });

  return {
    profile: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting creator statistics
 */
export const useCreatorStatsData = (creatorAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getCreatorStats",
    args: [creatorAddress],
    enabled: !!creatorAddress && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    stats: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting consumer statistics
 */
export const useConsumerStatsData = (consumerAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getConsumerStats",
    args: [consumerAddress],
    enabled: !!consumerAddress && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    stats: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting followers list
 */
export const useFollowersList = (userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getFollowers",
    args: [userAddress],
    enabled: !!userAddress && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    followers: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting following list
 */
export const useFollowingList = (userAddress) => {
  const { data, isLoading, isError, error, refetch } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getFollowing",
    args: [userAddress],
    enabled: !!userAddress && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    following: data,
    isLoading,
    isError,
    error,
    refetch,
  };
};

/**
 * Hook for getting profile by username
 */
export const useProfileByUsername = (username) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "getProfileByUsername",
    args: [username],
    enabled: !!username && !!USER_PROFILE_ADDRESS,
  });

  return {
    profile: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for checking username availability
 */
export const useUsernameAvailability = (username) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "isUsernameAvailable",
    args: [username],
    enabled: !!username && !!USER_PROFILE_ADDRESS,
  });

  return {
    isAvailable: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for checking if following
 */
export const useIsFollowing = (follower, creator) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "isFollowing",
    args: [follower, creator],
    enabled: !!follower && !!creator && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    isFollowing: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for checking if profile exists
 */
export const useProfileExists = (userAddress) => {
  const { data, isLoading, isError, error } = useContractRead({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "profileExists",
    args: [userAddress],
    enabled: !!userAddress && !!USER_PROFILE_ADDRESS,
    watch: true,
  });

  return {
    exists: data,
    isLoading,
    isError,
    error,
  };
};

/**
 * Hook for deactivating profile
 */
export const useDeactivateProfile = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "deactivateProfile",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    deactivateProfile: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Hook for reactivating profile
 */
export const useReactivateProfile = () => {
  const { write, data, isLoading, isError, error } = useContractWrite({
    address: USER_PROFILE_ADDRESS,
    abi: UserProfileABI,
    functionName: "reactivateProfile",
  });

  const { isLoading: isTxLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });

  return {
    reactivateProfile: write,
    data,
    isLoading: isLoading || isTxLoading,
    isSuccess,
    isError,
    error,
  };
};

/**
 * Utility function to get user role name
 */
export const getUserRoleName = (role) => {
  const names = {
    [UserRole.CONSUMER]: "Consumer",
    [UserRole.CREATOR]: "Creator",
    [UserRole.BOTH]: "Creator & Consumer",
  };
  return names[role] || "Unknown";
};

/**
 * Utility function to calculate reputation level
 */
export const getReputationLevel = (score) => {
  if (score >= 900) return { level: "Legendary", color: "gold" };
  if (score >= 750) return { level: "Expert", color: "purple" };
  if (score >= 600) return { level: "Advanced", color: "blue" };
  if (score >= 400) return { level: "Intermediate", color: "green" };
  if (score >= 200) return { level: "Beginner", color: "gray" };
  return { level: "New", color: "slate" };
};

/**
 * Combined hook for profile operations
 */
export const useUserProfile = () => {
  const create = useCreateProfile();
  const update = useUpdateProfileData();
  const follow = useFollowCreator();
  const unfollow = useUnfollowCreator();
  const deactivate = useDeactivateProfile();
  const reactivate = useReactivateProfile();

  return {
    create,
    update,
    follow,
    unfollow,
    deactivate,
    reactivate,
    contractAddress: USER_PROFILE_ADDRESS,
  };
};

// Aliases for backward compatibility
export const useProfileDetails = useUserProfileData;
export const useUpdateProfile = useUpdateProfileData;
export const useCreatorStats = useCreatorStatsData;
export const useConsumerStats = useConsumerStatsData;
export const useFollowers = useFollowersList;
export const useFollowing = useFollowingList;

export default {
  useCreateProfile,
  useUpdateProfileData,
  useFollowCreator,
  useUnfollowCreator,
  useUserProfileData,
  useCreatorStatsData,
  useConsumerStatsData,
  useFollowersList,
  useFollowingList,
  useProfileByUsername,
  useUsernameAvailability,
  useIsFollowing,
  useProfileExists,
  useDeactivateProfile,
  useReactivateProfile,
  useUserProfile,
  UserRole,
  getUserRoleName,
  getReputationLevel,
};
