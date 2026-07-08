// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title UserProfile
 * @dev Manages user and creator profiles with portfolio tracking and reputation system
 * @notice Handles profile creation, updates, and reputation management
 */
contract UserProfile {
    
    /// @notice User role types
    enum UserRole {
        CONSUMER,       // Regular content consumer
        CREATOR,        // Content creator
        BOTH            // Both creator and consumer
    }

    /// @notice Profile structure
    struct Profile {
        address userAddress;
        string username;
        string bio;
        string profileImageHash;    // IPFS hash of profile image
        string bannerImageHash;     // IPFS hash of banner image
        string websiteUrl;
        string twitterHandle;
        string discordHandle;
        UserRole role;
        uint256 createdAt;
        uint256 lastUpdated;
        bool isActive;
    }

    /// @notice Creator statistics
    struct CreatorStats {
        address creator;
        uint256 totalContent;
        uint256 totalSales;
        uint256 totalEarnings;
        uint256 totalLicensesSold;
        uint256 followerCount;
        uint256 reputationScore;    // 0-1000
        uint256 totalReviews;
        uint256 averageRating;      // 0-500 (representing 0-5.00 stars)
    }

    /// @notice Consumer statistics
    struct ConsumerStats {
        address consumer;
        uint256 totalPurchases;
        uint256 totalSpent;
        uint256 activeLicenses;
        uint256 followingCount;
    }

    /// @notice Social connection structure
    struct Following {
        address follower;
        address following;
        uint256 timestamp;
    }

    // State variables
    uint256 public profileCount;
    uint256 public creatorCount;
    
    // Mappings
    mapping(address => Profile) public profiles;
    mapping(address => CreatorStats) public creatorStats;
    mapping(address => ConsumerStats) public consumerStats;
    mapping(string => address) public usernameToAddress;
    mapping(address => bool) public profileExists;
    
    // Social mappings
    mapping(address => mapping(address => bool)) public isFollowing;
    mapping(address => address[]) private followers;
    mapping(address => address[]) private following;

    // Events
    event ProfileCreated(
        address indexed user,
        string username,
        UserRole role,
        uint256 timestamp
    );

    event ProfileUpdated(
        address indexed user,
        string username
    );

    event UserFollowed(
        address indexed follower,
        address indexed following,
        uint256 timestamp
    );

    event UserUnfollowed(
        address indexed follower,
        address indexed following
    );

    event StatsUpdated(
        address indexed user,
        string statType,
        uint256 value
    );

    event ReputationUpdated(
        address indexed creator,
        uint256 newScore
    );

    /**
     * @dev Create a new user profile
     * @param _username Unique username
     * @param _bio User biography
     * @param _profileImageHash IPFS hash of profile image
     * @param _role User role
     */
    function createProfile(
        string memory _username,
        string memory _bio,
        string memory _profileImageHash,
        UserRole _role
    ) external {
        require(!profileExists[msg.sender], "Profile already exists");
        require(bytes(_username).length > 0 && bytes(_username).length <= 30, "Invalid username length");
        require(usernameToAddress[_username] == address(0), "Username already taken");

        profiles[msg.sender] = Profile({
            userAddress: msg.sender,
            username: _username,
            bio: _bio,
            profileImageHash: _profileImageHash,
            bannerImageHash: "",
            websiteUrl: "",
            twitterHandle: "",
            discordHandle: "",
            role: _role,
            createdAt: block.timestamp,
            lastUpdated: block.timestamp,
            isActive: true
        });

        usernameToAddress[_username] = msg.sender;
        profileExists[msg.sender] = true;
        profileCount++;

        // Initialize stats based on role
        if (_role == UserRole.CREATOR || _role == UserRole.BOTH) {
            creatorStats[msg.sender] = CreatorStats({
                creator: msg.sender,
                totalContent: 0,
                totalSales: 0,
                totalEarnings: 0,
                totalLicensesSold: 0,
                followerCount: 0,
                reputationScore: 500, // Start with neutral reputation
                totalReviews: 0,
                averageRating: 0
            });
            creatorCount++;
        }

        if (_role == UserRole.CONSUMER || _role == UserRole.BOTH) {
            consumerStats[msg.sender] = ConsumerStats({
                consumer: msg.sender,
                totalPurchases: 0,
                totalSpent: 0,
                activeLicenses: 0,
                followingCount: 0
            });
        }

        emit ProfileCreated(msg.sender, _username, _role, block.timestamp);
    }

    /**
     * @dev Update user profile
     * @param _username New username (empty string to keep current)
     * @param _bio New bio
     * @param _profileImageHash New profile image hash
     * @param _bannerImageHash Banner image hash
     * @param _websiteUrl Website URL
     * @param _twitterHandle Twitter handle
     * @param _discordHandle Discord handle
     */
    function updateProfile(
        string memory _username,
        string memory _bio,
        string memory _profileImageHash,
        string memory _bannerImageHash,
        string memory _websiteUrl,
        string memory _twitterHandle,
        string memory _discordHandle
    ) external {
        require(profileExists[msg.sender], "Profile does not exist");
        
        Profile storage profile = profiles[msg.sender];

        // Update username if provided and different
        if (bytes(_username).length > 0 && 
            keccak256(bytes(_username)) != keccak256(bytes(profile.username))) {
            require(usernameToAddress[_username] == address(0), "Username already taken");
            
            // Remove old username mapping
            delete usernameToAddress[profile.username];
            
            // Set new username
            profile.username = _username;
            usernameToAddress[_username] = msg.sender;
        }

        profile.bio = _bio;
        profile.profileImageHash = _profileImageHash;
        profile.bannerImageHash = _bannerImageHash;
        profile.websiteUrl = _websiteUrl;
        profile.twitterHandle = _twitterHandle;
        profile.discordHandle = _discordHandle;
        profile.lastUpdated = block.timestamp;

        emit ProfileUpdated(msg.sender, profile.username);
    }

    /**
     * @dev Follow a creator
     * @param _creator Creator address to follow
     */
    function followCreator(address _creator) external {
        require(profileExists[msg.sender], "Follower profile does not exist");
        require(profileExists[_creator], "Creator profile does not exist");
        require(msg.sender != _creator, "Cannot follow yourself");
        require(!isFollowing[msg.sender][_creator], "Already following");

        isFollowing[msg.sender][_creator] = true;
        followers[_creator].push(msg.sender);
        following[msg.sender].push(_creator);

        // Update stats
        creatorStats[_creator].followerCount++;
        consumerStats[msg.sender].followingCount++;

        emit UserFollowed(msg.sender, _creator, block.timestamp);
    }

    /**
     * @dev Unfollow a creator
     * @param _creator Creator address to unfollow
     */
    function unfollowCreator(address _creator) external {
        require(isFollowing[msg.sender][_creator], "Not following this creator");

        isFollowing[msg.sender][_creator] = false;

        // Remove from arrays (simplified - in production, use more efficient method)
        _removeFromArray(followers[_creator], msg.sender);
        _removeFromArray(following[msg.sender], _creator);

        // Update stats
        if (creatorStats[_creator].followerCount > 0) {
            creatorStats[_creator].followerCount--;
        }
        if (consumerStats[msg.sender].followingCount > 0) {
            consumerStats[msg.sender].followingCount--;
        }

        emit UserUnfollowed(msg.sender, _creator);
    }

    /**
     * @dev Update creator stats (called by other contracts)
     * @param _creator Creator address
     * @param _contentDelta Change in content count
     * @param _salesDelta Change in sales count
     * @param _earningsDelta Change in earnings
     * @param _licensesDelta Change in licenses sold
     */
    function updateCreatorStats(
        address _creator,
        int256 _contentDelta,
        int256 _salesDelta,
        int256 _earningsDelta,
        int256 _licensesDelta
    ) external {
        require(profileExists[_creator], "Creator profile does not exist");
        
        CreatorStats storage stats = creatorStats[_creator];

        if (_contentDelta != 0) {
            stats.totalContent = _applyDelta(stats.totalContent, _contentDelta);
            emit StatsUpdated(_creator, "content", stats.totalContent);
        }
        if (_salesDelta != 0) {
            stats.totalSales = _applyDelta(stats.totalSales, _salesDelta);
            emit StatsUpdated(_creator, "sales", stats.totalSales);
        }
        if (_earningsDelta != 0) {
            stats.totalEarnings = _applyDelta(stats.totalEarnings, _earningsDelta);
            emit StatsUpdated(_creator, "earnings", stats.totalEarnings);
        }
        if (_licensesDelta != 0) {
            stats.totalLicensesSold = _applyDelta(stats.totalLicensesSold, _licensesDelta);
            emit StatsUpdated(_creator, "licenses", stats.totalLicensesSold);
        }
    }

    /**
     * @dev Update consumer stats (called by other contracts)
     * @param _consumer Consumer address
     * @param _purchasesDelta Change in purchases count
     * @param _spentDelta Change in amount spent
     * @param _activeLicensesDelta Change in active licenses
     */
    function updateConsumerStats(
        address _consumer,
        int256 _purchasesDelta,
        int256 _spentDelta,
        int256 _activeLicensesDelta
    ) external {
        require(profileExists[_consumer], "Consumer profile does not exist");
        
        ConsumerStats storage stats = consumerStats[_consumer];

        if (_purchasesDelta != 0) {
            stats.totalPurchases = _applyDelta(stats.totalPurchases, _purchasesDelta);
        }
        if (_spentDelta != 0) {
            stats.totalSpent = _applyDelta(stats.totalSpent, _spentDelta);
        }
        if (_activeLicensesDelta != 0) {
            stats.activeLicenses = _applyDelta(stats.activeLicenses, _activeLicensesDelta);
        }
    }

    /**
     * @dev Update creator rating and reputation
     * @param _creator Creator address
     * @param _newRating New rating (0-500 representing 0-5.00 stars)
     * @param _reviewCount Number of reviews
     */
    function updateCreatorRating(
        address _creator,
        uint256 _newRating,
        uint256 _reviewCount
    ) external {
        require(profileExists[_creator], "Creator profile does not exist");
        
        CreatorStats storage stats = creatorStats[_creator];
        stats.averageRating = _newRating;
        stats.totalReviews = _reviewCount;

        // Calculate reputation based on rating and engagement
        uint256 baseReputation = (_newRating * 1000) / 500; // Convert 0-500 to 0-1000
        uint256 engagementBonus = (stats.totalSales > 100) ? 50 : (stats.totalSales / 2);
        uint256 followerBonus = (stats.followerCount > 50) ? 50 : stats.followerCount;
        
        stats.reputationScore = baseReputation + engagementBonus + followerBonus;
        if (stats.reputationScore > 1000) {
            stats.reputationScore = 1000;
        }

        emit ReputationUpdated(_creator, stats.reputationScore);
    }

    /**
     * @dev Get user profile
     * @param _user User address
     * @return Profile struct
     */
    function getProfile(address _user) external view returns (Profile memory) {
        require(profileExists[_user], "Profile does not exist");
        return profiles[_user];
    }

    /**
     * @dev Get creator statistics
     * @param _creator Creator address
     * @return CreatorStats struct
     */
    function getCreatorStats(address _creator) external view returns (CreatorStats memory) {
        return creatorStats[_creator];
    }

    /**
     * @dev Get consumer statistics
     * @param _consumer Consumer address
     * @return ConsumerStats struct
     */
    function getConsumerStats(address _consumer) external view returns (ConsumerStats memory) {
        return consumerStats[_consumer];
    }

    /**
     * @dev Get followers list
     * @param _user User address
     * @return Array of follower addresses
     */
    function getFollowers(address _user) external view returns (address[] memory) {
        return followers[_user];
    }

    /**
     * @dev Get following list
     * @param _user User address
     * @return Array of addresses being followed
     */
    function getFollowing(address _user) external view returns (address[] memory) {
        return following[_user];
    }

    /**
     * @dev Get profile by username
     * @param _username Username to lookup
     * @return Profile struct
     */
    function getProfileByUsername(string memory _username) 
        external 
        view 
        returns (Profile memory) 
    {
        address userAddress = usernameToAddress[_username];
        require(userAddress != address(0), "Username not found");
        return profiles[userAddress];
    }

    /**
     * @dev Check if username is available
     * @param _username Username to check
     * @return Boolean indicating availability
     */
    function isUsernameAvailable(string memory _username) external view returns (bool) {
        return usernameToAddress[_username] == address(0);
    }

    /**
     * @dev Get top creators by reputation
     * @param _limit Number of creators to return
     * @return Array of creator addresses
     */
    function getTopCreators(uint256 _limit) external pure returns (address[] memory) {
        // Simplified implementation - in production, use off-chain indexing
        // This is gas-intensive for large datasets
        
        address[] memory topCreators = new address[](_limit);
        
        // This is a simplified version - production would need optimization
        // using off-chain indexing with The Graph or similar
        return topCreators;
    }

    /**
     * @dev Deactivate profile
     */
    function deactivateProfile() external {
        require(profileExists[msg.sender], "Profile does not exist");
        profiles[msg.sender].isActive = false;
    }

    /**
     * @dev Reactivate profile
     */
    function reactivateProfile() external {
        require(profileExists[msg.sender], "Profile does not exist");
        profiles[msg.sender].isActive = true;
    }

    // Internal functions

    /**
     * @dev Apply delta to uint256 value
     */
    function _applyDelta(uint256 _current, int256 _delta) internal pure returns (uint256) {
        if (_delta >= 0) {
            return _current + uint256(_delta);
        } else {
            uint256 decrease = uint256(-_delta);
            return _current > decrease ? _current - decrease : 0;
        }
    }

    /**
     * @dev Remove address from array
     */
    function _removeFromArray(address[] storage _array, address _element) internal {
        for (uint256 i = 0; i < _array.length; i++) {
            if (_array[i] == _element) {
                _array[i] = _array[_array.length - 1];
                _array.pop();
                break;
            }
        }
    }
}
