// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title ReviewSystem
 * @dev Manages ratings, reviews, and feedback with spam prevention
 * @notice Handles content reviews, creator reviews, and helpful vote system
 */
contract ReviewSystem is ReentrancyGuard {
    
    /// @notice Review structure
    struct Review {
        uint256 reviewId;
        uint256 contentId;
        address reviewer;
        address creator;
        uint256 rating;             // 0-500 (representing 0-5.00 stars)
        string reviewText;
        uint256 timestamp;
        uint256 helpfulCount;
        uint256 reportCount;
        bool isVerified;            // Verified purchase
        bool isActive;
    }

    /// @notice Aggregated ratings for content
    struct ContentRating {
        uint256 contentId;
        uint256 totalReviews;
        uint256 averageRating;      // 0-500
        uint256 fiveStarCount;
        uint256 fourStarCount;
        uint256 threeStarCount;
        uint256 twoStarCount;
        uint256 oneStarCount;
    }

    /// @notice Creator aggregate ratings
    struct CreatorRating {
        address creator;
        uint256 totalReviews;
        uint256 averageRating;
        uint256 totalContentRated;
    }

    // State variables
    uint256 public reviewCount;
    uint256 public constant MIN_REVIEW_LENGTH = 10;
    uint256 public constant MAX_REVIEW_LENGTH = 1000;
    uint256 public constant SPAM_REPORT_THRESHOLD = 5;
    uint256 public reviewCooldown = 1 hours; // Prevent spam

    // Mappings
    mapping(uint256 => Review) public reviews;
    mapping(uint256 => ContentRating) public contentRatings;
    mapping(address => CreatorRating) public creatorRatings;
    mapping(uint256 => uint256[]) private contentReviewIds;
    mapping(address => uint256[]) private userReviewIds;
    mapping(address => uint256[]) private creatorReviewIds;
    
    // Spam prevention
    mapping(address => uint256) public lastReviewTime;
    mapping(uint256 => mapping(address => bool)) public hasReviewed; // contentId => user => hasReviewed
    mapping(uint256 => mapping(address => bool)) public hasVotedHelpful; // reviewId => user => hasVoted
    mapping(uint256 => mapping(address => bool)) public hasReportedReview; // reviewId => user => hasReported
    mapping(address => mapping(address => bool)) public hasPurchased; // user => creator => hasPurchased (simplified)

    // Events
    event ReviewSubmitted(
        uint256 indexed reviewId,
        uint256 indexed contentId,
        address indexed reviewer,
        uint256 rating,
        bool isVerified
    );

    event ReviewUpdated(
        uint256 indexed reviewId,
        uint256 newRating,
        string newReviewText
    );

    event ReviewDeleted(
        uint256 indexed reviewId,
        address indexed reviewer
    );

    event ReviewHelpful(
        uint256 indexed reviewId,
        address indexed voter,
        uint256 newCount
    );

    event ReviewReported(
        uint256 indexed reviewId,
        address indexed reporter,
        uint256 reportCount
    );

    event RatingUpdated(
        uint256 indexed contentId,
        uint256 averageRating,
        uint256 totalReviews
    );

    /**
     * @dev Submit a review for content
     * @param _contentId Content ID
     * @param _creator Creator address
     * @param _rating Rating (0-500 representing 0-5.00 stars)
     * @param _reviewText Review text
     * @param _hasLicense Whether reviewer has purchased the content
     */
    function submitReview(
        uint256 _contentId,
        address _creator,
        uint256 _rating,
        string memory _reviewText,
        bool _hasLicense
    ) external nonReentrant {
        require(_rating <= 500, "Rating must be 0-500");
        require(
            bytes(_reviewText).length >= MIN_REVIEW_LENGTH && 
            bytes(_reviewText).length <= MAX_REVIEW_LENGTH,
            "Invalid review length"
        );
        require(msg.sender != _creator, "Cannot review own content");
        require(!hasReviewed[_contentId][msg.sender], "Already reviewed this content");
        require(
            block.timestamp >= lastReviewTime[msg.sender] + reviewCooldown,
            "Review cooldown active"
        );

        reviewCount++;

        reviews[reviewCount] = Review({
            reviewId: reviewCount,
            contentId: _contentId,
            reviewer: msg.sender,
            creator: _creator,
            rating: _rating,
            reviewText: _reviewText,
            timestamp: block.timestamp,
            helpfulCount: 0,
            reportCount: 0,
            isVerified: _hasLicense,
            isActive: true
        });

        // Update mappings
        contentReviewIds[_contentId].push(reviewCount);
        userReviewIds[msg.sender].push(reviewCount);
        creatorReviewIds[_creator].push(reviewCount);
        hasReviewed[_contentId][msg.sender] = true;
        lastReviewTime[msg.sender] = block.timestamp;

        // Update content rating
        _updateContentRating(_contentId, _rating, true);
        
        // Update creator rating
        _updateCreatorRating(_creator, _contentId);

        emit ReviewSubmitted(reviewCount, _contentId, msg.sender, _rating, _hasLicense);
    }

    /**
     * @dev Update an existing review
     * @param _reviewId Review ID
     * @param _newRating New rating
     * @param _newReviewText New review text
     */
    function updateReview(
        uint256 _reviewId,
        uint256 _newRating,
        string memory _newReviewText
    ) external {
        require(_reviewId > 0 && _reviewId <= reviewCount, "Invalid review ID");
        
        Review storage review = reviews[_reviewId];
        require(review.reviewer == msg.sender, "Not the reviewer");
        require(review.isActive, "Review is not active");
        require(_newRating <= 500, "Rating must be 0-500");
        require(
            bytes(_newReviewText).length >= MIN_REVIEW_LENGTH && 
            bytes(_newReviewText).length <= MAX_REVIEW_LENGTH,
            "Invalid review length"
        );

        uint256 oldRating = review.rating;
        
        review.rating = _newRating;
        review.reviewText = _newReviewText;

        // Update content rating (remove old, add new)
        _updateContentRating(review.contentId, oldRating, false);
        _updateContentRating(review.contentId, _newRating, true);
        
        // Update creator rating
        _updateCreatorRating(review.creator, review.contentId);

        emit ReviewUpdated(_reviewId, _newRating, _newReviewText);
    }

    /**
     * @dev Delete a review
     * @param _reviewId Review ID
     */
    function deleteReview(uint256 _reviewId) external {
        require(_reviewId > 0 && _reviewId <= reviewCount, "Invalid review ID");
        
        Review storage review = reviews[_reviewId];
        require(review.reviewer == msg.sender, "Not the reviewer");
        require(review.isActive, "Review already deleted");

        review.isActive = false;

        // Update content rating
        _updateContentRating(review.contentId, review.rating, false);
        
        // Update creator rating
        _updateCreatorRating(review.creator, review.contentId);

        emit ReviewDeleted(_reviewId, msg.sender);
    }

    /**
     * @dev Mark a review as helpful
     * @param _reviewId Review ID
     */
    function markReviewHelpful(uint256 _reviewId) external {
        require(_reviewId > 0 && _reviewId <= reviewCount, "Invalid review ID");
        
        Review storage review = reviews[_reviewId];
        require(review.isActive, "Review is not active");
        require(!hasVotedHelpful[_reviewId][msg.sender], "Already voted");
        require(msg.sender != review.reviewer, "Cannot vote on own review");

        hasVotedHelpful[_reviewId][msg.sender] = true;
        review.helpfulCount++;

        emit ReviewHelpful(_reviewId, msg.sender, review.helpfulCount);
    }

    /**
     * @dev Report a review for spam/abuse
     * @param _reviewId Review ID
     */
    function reportReview(uint256 _reviewId) external {
        require(_reviewId > 0 && _reviewId <= reviewCount, "Invalid review ID");
        
        Review storage review = reviews[_reviewId];
        require(review.isActive, "Review is not active");
        require(!hasReportedReview[_reviewId][msg.sender], "Already reported");
        require(msg.sender != review.reviewer, "Cannot report own review");

        hasReportedReview[_reviewId][msg.sender] = true;
        review.reportCount++;

        // Auto-deactivate if threshold reached
        if (review.reportCount >= SPAM_REPORT_THRESHOLD) {
            review.isActive = false;
            
            // Update ratings
            _updateContentRating(review.contentId, review.rating, false);
            _updateCreatorRating(review.creator, review.contentId);
        }

        emit ReviewReported(_reviewId, msg.sender, review.reportCount);
    }

    /**
     * @dev Get all reviews for content
     * @param _contentId Content ID
     * @return Array of Review structs
     */
    function getContentReviews(uint256 _contentId) external view returns (Review[] memory) {
        uint256[] memory reviewIds = contentReviewIds[_contentId];
        
        // Count active reviews
        uint256 activeCount = 0;
        for (uint256 i = 0; i < reviewIds.length; i++) {
            if (reviews[reviewIds[i]].isActive) {
                activeCount++;
            }
        }

        Review[] memory activeReviews = new Review[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < reviewIds.length; i++) {
            if (reviews[reviewIds[i]].isActive) {
                activeReviews[currentIndex] = reviews[reviewIds[i]];
                currentIndex++;
            }
        }

        return activeReviews;
    }

    /**
     * @dev Get verified reviews for content (from purchasers)
     * @param _contentId Content ID
     * @return Array of verified Review structs
     */
    function getVerifiedReviews(uint256 _contentId) external view returns (Review[] memory) {
        uint256[] memory reviewIds = contentReviewIds[_contentId];
        
        // Count verified reviews
        uint256 verifiedCount = 0;
        for (uint256 i = 0; i < reviewIds.length; i++) {
            Review memory review = reviews[reviewIds[i]];
            if (review.isActive && review.isVerified) {
                verifiedCount++;
            }
        }

        Review[] memory verifiedReviews = new Review[](verifiedCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < reviewIds.length; i++) {
            Review memory review = reviews[reviewIds[i]];
            if (review.isActive && review.isVerified) {
                verifiedReviews[currentIndex] = review;
                currentIndex++;
            }
        }

        return verifiedReviews;
    }

    /**
     * @dev Get all reviews by a user
     * @param _user User address
     * @return Array of Review structs
     */
    function getUserReviews(address _user) external view returns (Review[] memory) {
        uint256[] memory reviewIds = userReviewIds[_user];
        Review[] memory userReviews = new Review[](reviewIds.length);

        for (uint256 i = 0; i < reviewIds.length; i++) {
            userReviews[i] = reviews[reviewIds[i]];
        }

        return userReviews;
    }

    /**
     * @dev Get all reviews for a creator's content
     * @param _creator Creator address
     * @return Array of Review structs
     */
    function getCreatorReviews(address _creator) external view returns (Review[] memory) {
        uint256[] memory reviewIds = creatorReviewIds[_creator];
        Review[] memory creatorReviews = new Review[](reviewIds.length);

        for (uint256 i = 0; i < reviewIds.length; i++) {
            creatorReviews[i] = reviews[reviewIds[i]];
        }

        return creatorReviews;
    }

    /**
     * @dev Get content rating summary
     * @param _contentId Content ID
     * @return ContentRating struct
     */
    function getContentRating(uint256 _contentId) external view returns (ContentRating memory) {
        return contentRatings[_contentId];
    }

    /**
     * @dev Get creator rating summary
     * @param _creator Creator address
     * @return CreatorRating struct
     */
    function getCreatorRating(address _creator) external view returns (CreatorRating memory) {
        return creatorRatings[_creator];
    }

    /**
     * @dev Get top rated content (simplified for production use off-chain indexing)
     * @return Array of content IDs
     */
    function getTopRatedContent(uint256 /* _minReviews */) 
        external 
        pure 
        returns (uint256[] memory) 
    {
        // Simplified implementation - production would use off-chain indexing
        // This would be gas-intensive for large datasets
        
        uint256[] memory topContent = new uint256[](10); // Return top 10
        return topContent;
    }

    /**
     * @dev Get most helpful reviews for content
     * @param _contentId Content ID
     * @param _limit Number of reviews to return
     * @return Array of Review structs
     */
    function getMostHelpfulReviews(uint256 _contentId, uint256 _limit) 
        external 
        view 
        returns (Review[] memory) 
    {
        uint256[] memory reviewIds = contentReviewIds[_contentId];
        
        // Count active reviews
        uint256 activeCount = 0;
        for (uint256 i = 0; i < reviewIds.length; i++) {
            if (reviews[reviewIds[i]].isActive) {
                activeCount++;
            }
        }

        uint256 resultCount = activeCount < _limit ? activeCount : _limit;
        Review[] memory mostHelpful = new Review[](resultCount);

        // Simplified - would need sorting in production
        uint256 currentIndex = 0;
        for (uint256 i = 0; i < reviewIds.length && currentIndex < resultCount; i++) {
            if (reviews[reviewIds[i]].isActive) {
                mostHelpful[currentIndex] = reviews[reviewIds[i]];
                currentIndex++;
            }
        }

        return mostHelpful;
    }

    /**
     * @dev Check if user has reviewed content
     * @param _contentId Content ID
     * @param _user User address
     * @return Boolean indicating if reviewed
     */
    function hasUserReviewed(uint256 _contentId, address _user) 
        external 
        view 
        returns (bool) 
    {
        return hasReviewed[_contentId][_user];
    }

    // Internal functions

    /**
     * @dev Update content rating aggregates
     */
    function _updateContentRating(
        uint256 _contentId,
        uint256 _rating,
        bool _isAdding
    ) internal {
        ContentRating storage rating = contentRatings[_contentId];

        if (_isAdding) {
            // Adding a new rating
            rating.totalReviews++;
            
            // Update star counts
            uint256 stars = (_rating + 99) / 100; // Round up to nearest star
            if (stars == 5) rating.fiveStarCount++;
            else if (stars == 4) rating.fourStarCount++;
            else if (stars == 3) rating.threeStarCount++;
            else if (stars == 2) rating.twoStarCount++;
            else if (stars == 1) rating.oneStarCount++;

        } else {
            // Removing a rating
            if (rating.totalReviews > 0) {
                rating.totalReviews--;
                
                // Update star counts
                uint256 stars = (_rating + 99) / 100;
                if (stars == 5 && rating.fiveStarCount > 0) rating.fiveStarCount--;
                else if (stars == 4 && rating.fourStarCount > 0) rating.fourStarCount--;
                else if (stars == 3 && rating.threeStarCount > 0) rating.threeStarCount--;
                else if (stars == 2 && rating.twoStarCount > 0) rating.twoStarCount--;
                else if (stars == 1 && rating.oneStarCount > 0) rating.oneStarCount--;
            }
        }

        // Recalculate average rating
        if (rating.totalReviews > 0) {
            uint256 totalRating = 
                (rating.fiveStarCount * 500) +
                (rating.fourStarCount * 400) +
                (rating.threeStarCount * 300) +
                (rating.twoStarCount * 200) +
                (rating.oneStarCount * 100);
            
            rating.averageRating = totalRating / rating.totalReviews;
        } else {
            rating.averageRating = 0;
        }

        rating.contentId = _contentId;

        emit RatingUpdated(_contentId, rating.averageRating, rating.totalReviews);
    }

    /**
     * @dev Update creator rating aggregates
     */
    function _updateCreatorRating(address _creator, uint256 /* _contentId */) internal {
        CreatorRating storage creatorRating = creatorRatings[_creator];
        
        // Get all active reviews for this creator
        uint256[] memory reviewIds = creatorReviewIds[_creator];
        uint256 totalRating = 0;
        uint256 activeReviews = 0;
        
        for (uint256 i = 0; i < reviewIds.length; i++) {
            Review memory review = reviews[reviewIds[i]];
            if (review.isActive) {
                totalRating += review.rating;
                activeReviews++;
            }
        }

        creatorRating.creator = _creator;
        creatorRating.totalReviews = activeReviews;
        creatorRating.averageRating = activeReviews > 0 ? totalRating / activeReviews : 0;
    }
}
