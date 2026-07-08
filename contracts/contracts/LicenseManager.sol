// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title LicenseManager
 * @dev Manages time-limited licenses with expiration and renewal functionality
 * @notice Handles both perpetual and time-limited license purchases
 */
contract LicenseManager is ReentrancyGuard, Ownable {
    
    /// @notice License duration types
    enum LicenseDuration {
        PERPETUAL,      // Never expires
        ONE_MONTH,      // 30 days
        THREE_MONTHS,   // 90 days
        SIX_MONTHS,     // 180 days
        ONE_YEAR        // 365 days
    }

    /// @notice License information structure
    struct License {
        uint256 licenseId;
        uint256 contentId;
        address licensee;
        LicenseDuration duration;
        uint256 purchaseDate;
        uint256 expirationDate;  // 0 for perpetual
        uint256 price;
        bool isActive;
        uint256 renewalCount;
    }

    /// @notice License pricing structure
    struct LicensePricing {
        uint256 perpetualPrice;
        uint256 oneMonthPrice;
        uint256 threeMonthPrice;
        uint256 sixMonthPrice;
        uint256 oneYearPrice;
    }

    // State variables
    uint256 public licenseCount;
    uint256 public platformFee = 10; // 10% platform fee
    
    // Mappings
    mapping(uint256 => License) public licenses;
    mapping(uint256 => LicensePricing) public contentPricing; // contentId => pricing
    mapping(address => uint256) public creatorEarnings;
    mapping(uint256 => address) public contentCreators; // contentId => creator
    mapping(address => uint256[]) private userLicenses;
    mapping(uint256 => mapping(address => uint256[])) private contentUserLicenses; // contentId => user => licenseIds

    // Events
    event LicensePurchased(
        uint256 indexed licenseId,
        uint256 indexed contentId,
        address indexed licensee,
        LicenseDuration duration,
        uint256 price,
        uint256 expirationDate
    );

    event LicenseRenewed(
        uint256 indexed licenseId,
        uint256 newExpirationDate,
        uint256 price
    );

    event LicenseRevoked(
        uint256 indexed licenseId,
        address indexed licensee
    );

    event PricingUpdated(
        uint256 indexed contentId,
        uint256 perpetualPrice,
        uint256 oneMonthPrice,
        uint256 threeMonthPrice,
        uint256 sixMonthPrice,
        uint256 oneYearPrice
    );

    event EarningsWithdrawn(
        address indexed creator,
        uint256 amount
    );

    /**
     * @dev Register content with pricing tiers
     * @param _contentId Content ID (from ContentNFT or ContentMarketplace)
     * @param _creator Creator address
     * @param _perpetualPrice Price for perpetual license
     * @param _oneMonthPrice Price for 1-month license
     * @param _threeMonthPrice Price for 3-month license
     * @param _sixMonthPrice Price for 6-month license
     * @param _oneYearPrice Price for 1-year license
     */
    function registerContent(
        uint256 _contentId,
        address _creator,
        uint256 _perpetualPrice,
        uint256 _oneMonthPrice,
        uint256 _threeMonthPrice,
        uint256 _sixMonthPrice,
        uint256 _oneYearPrice
    ) external {
        require(_creator != address(0), "Invalid creator address");
        require(contentCreators[_contentId] == address(0), "Content already registered");
        
        contentCreators[_contentId] = _creator;
        contentPricing[_contentId] = LicensePricing({
            perpetualPrice: _perpetualPrice,
            oneMonthPrice: _oneMonthPrice,
            threeMonthPrice: _threeMonthPrice,
            sixMonthPrice: _sixMonthPrice,
            oneYearPrice: _oneYearPrice
        });

        emit PricingUpdated(
            _contentId,
            _perpetualPrice,
            _oneMonthPrice,
            _threeMonthPrice,
            _sixMonthPrice,
            _oneYearPrice
        );
    }

    /**
     * @dev Purchase a license for content
     * @param _contentId Content ID
     * @param _duration License duration type
     */
    function purchaseLicense(
        uint256 _contentId,
        LicenseDuration _duration
    ) external payable nonReentrant {
        require(contentCreators[_contentId] != address(0), "Content not registered");
        
        address creator = contentCreators[_contentId];
        require(msg.sender != creator, "Creator cannot purchase own content");

        uint256 price = _getLicensePrice(_contentId, _duration);
        require(msg.value == price, "Incorrect payment amount");

        // Check if user already has an active license
        uint256[] memory existingLicenses = contentUserLicenses[_contentId][msg.sender];
        for (uint256 i = 0; i < existingLicenses.length; i++) {
            License storage existingLicense = licenses[existingLicenses[i]];
            if (existingLicense.isActive && !_isExpired(existingLicenses[i])) {
                revert("Active license already exists");
            }
        }

        // Calculate expiration date
        uint256 expirationDate = _calculateExpirationDate(_duration);

        // Create license
        licenseCount++;
        licenses[licenseCount] = License({
            licenseId: licenseCount,
            contentId: _contentId,
            licensee: msg.sender,
            duration: _duration,
            purchaseDate: block.timestamp,
            expirationDate: expirationDate,
            price: price,
            isActive: true,
            renewalCount: 0
        });

        // Update mappings
        userLicenses[msg.sender].push(licenseCount);
        contentUserLicenses[_contentId][msg.sender].push(licenseCount);

        // Calculate platform fee and creator payment
        uint256 platformAmount = (msg.value * platformFee) / 100;
        uint256 creatorAmount = msg.value - platformAmount;
        creatorEarnings[creator] += creatorAmount;

        emit LicensePurchased(
            licenseCount,
            _contentId,
            msg.sender,
            _duration,
            price,
            expirationDate
        );
    }

    /**
     * @dev Renew an existing license
     * @param _licenseId License ID to renew
     */
    function renewLicense(uint256 _licenseId) external payable nonReentrant {
        require(_licenseId > 0 && _licenseId <= licenseCount, "Invalid license ID");
        
        License storage license = licenses[_licenseId];
        require(license.licensee == msg.sender, "Not the license owner");
        require(license.isActive, "License is not active");
        require(license.duration != LicenseDuration.PERPETUAL, "Perpetual license cannot be renewed");

        uint256 price = _getLicensePrice(license.contentId, license.duration);
        require(msg.value == price, "Incorrect payment amount");

        // Calculate new expiration date
        uint256 baseDate = license.expirationDate > block.timestamp 
            ? license.expirationDate 
            : block.timestamp;
        
        license.expirationDate = _calculateExpirationDateFrom(license.duration, baseDate);
        license.renewalCount++;

        // Process payment
        address creator = contentCreators[license.contentId];
        uint256 platformAmount = (msg.value * platformFee) / 100;
        uint256 creatorAmount = msg.value - platformAmount;
        creatorEarnings[creator] += creatorAmount;

        emit LicenseRenewed(_licenseId, license.expirationDate, price);
    }

    /**
     * @dev Revoke a license (only by creator)
     * @param _licenseId License ID to revoke
     */
    function revokeLicense(uint256 _licenseId) external {
        require(_licenseId > 0 && _licenseId <= licenseCount, "Invalid license ID");
        
        License storage license = licenses[_licenseId];
        require(contentCreators[license.contentId] == msg.sender, "Only creator can revoke");
        require(license.isActive, "License already inactive");

        license.isActive = false;

        emit LicenseRevoked(_licenseId, license.licensee);
    }

    /**
     * @dev Check if a user has an active license for content
     * @param _contentId Content ID
     * @param _user User address
     * @return Boolean indicating active license status
     */
    function hasActiveLicense(uint256 _contentId, address _user) external view returns (bool) {
        uint256[] memory userContentLicenses = contentUserLicenses[_contentId][_user];
        
        for (uint256 i = 0; i < userContentLicenses.length; i++) {
            uint256 licenseId = userContentLicenses[i];
            if (licenses[licenseId].isActive && !_isExpired(licenseId)) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * @dev Get all licenses for a user
     * @param _user User address
     * @return Array of License structs
     */
    function getUserLicenses(address _user) external view returns (License[] memory) {
        uint256[] memory licenseIds = userLicenses[_user];
        License[] memory result = new License[](licenseIds.length);

        for (uint256 i = 0; i < licenseIds.length; i++) {
            result[i] = licenses[licenseIds[i]];
        }

        return result;
    }

    /**
     * @dev Get active licenses for a user
     * @param _user User address
     * @return Array of active License structs
     */
    function getActiveLicenses(address _user) external view returns (License[] memory) {
        uint256[] memory licenseIds = userLicenses[_user];
        
        // Count active licenses
        uint256 activeCount = 0;
        for (uint256 i = 0; i < licenseIds.length; i++) {
            if (licenses[licenseIds[i]].isActive && !_isExpired(licenseIds[i])) {
                activeCount++;
            }
        }

        License[] memory result = new License[](activeCount);
        uint256 currentIndex = 0;

        for (uint256 i = 0; i < licenseIds.length; i++) {
            uint256 licenseId = licenseIds[i];
            if (licenses[licenseId].isActive && !_isExpired(licenseId)) {
                result[currentIndex] = licenses[licenseId];
                currentIndex++;
            }
        }

        return result;
    }

    /**
     * @dev Update content pricing
     * @param _contentId Content ID
     * @param _perpetualPrice New perpetual price
     * @param _oneMonthPrice New 1-month price
     * @param _threeMonthPrice New 3-month price
     * @param _sixMonthPrice New 6-month price
     * @param _oneYearPrice New 1-year price
     */
    function updatePricing(
        uint256 _contentId,
        uint256 _perpetualPrice,
        uint256 _oneMonthPrice,
        uint256 _threeMonthPrice,
        uint256 _sixMonthPrice,
        uint256 _oneYearPrice
    ) external {
        require(contentCreators[_contentId] == msg.sender, "Only creator can update pricing");

        contentPricing[_contentId] = LicensePricing({
            perpetualPrice: _perpetualPrice,
            oneMonthPrice: _oneMonthPrice,
            threeMonthPrice: _threeMonthPrice,
            sixMonthPrice: _sixMonthPrice,
            oneYearPrice: _oneYearPrice
        });

        emit PricingUpdated(
            _contentId,
            _perpetualPrice,
            _oneMonthPrice,
            _threeMonthPrice,
            _sixMonthPrice,
            _oneYearPrice
        );
    }

    /**
     * @dev Withdraw accumulated earnings
     */
    function withdrawEarnings() external nonReentrant {
        uint256 earnings = creatorEarnings[msg.sender];
        require(earnings > 0, "No earnings to withdraw");

        creatorEarnings[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: earnings}("");
        require(success, "Withdrawal failed");

        emit EarningsWithdrawn(msg.sender, earnings);
    }

    /**
     * @dev Update platform fee (only owner)
     * @param _newFee New platform fee percentage
     */
    function updatePlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 20, "Fee cannot exceed 20%");
        platformFee = _newFee;
    }

    /**
     * @dev Withdraw platform fees (only owner)
     */
    function withdrawPlatformFees() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        
        // Note: In production, track platform fees separately
        uint256 platformBalance = balance; // Simplified
        require(platformBalance > 0, "No platform fees to withdraw");

        (bool success, ) = payable(owner()).call{value: platformBalance}("");
        require(success, "Platform withdrawal failed");
    }

    // Internal functions

    /**
     * @dev Get license price based on duration
     */
    function _getLicensePrice(uint256 _contentId, LicenseDuration _duration) 
        internal 
        view 
        returns (uint256) 
    {
        LicensePricing memory pricing = contentPricing[_contentId];
        
        if (_duration == LicenseDuration.PERPETUAL) return pricing.perpetualPrice;
        if (_duration == LicenseDuration.ONE_MONTH) return pricing.oneMonthPrice;
        if (_duration == LicenseDuration.THREE_MONTHS) return pricing.threeMonthPrice;
        if (_duration == LicenseDuration.SIX_MONTHS) return pricing.sixMonthPrice;
        if (_duration == LicenseDuration.ONE_YEAR) return pricing.oneYearPrice;
        
        revert("Invalid duration");
    }

    /**
     * @dev Calculate expiration date from current time
     */
    function _calculateExpirationDate(LicenseDuration _duration) 
        internal 
        view 
        returns (uint256) 
    {
        return _calculateExpirationDateFrom(_duration, block.timestamp);
    }

    /**
     * @dev Calculate expiration date from a specific time
     */
    function _calculateExpirationDateFrom(LicenseDuration _duration, uint256 _fromDate) 
        internal 
        pure 
        returns (uint256) 
    {
        if (_duration == LicenseDuration.PERPETUAL) return 0;
        if (_duration == LicenseDuration.ONE_MONTH) return _fromDate + 30 days;
        if (_duration == LicenseDuration.THREE_MONTHS) return _fromDate + 90 days;
        if (_duration == LicenseDuration.SIX_MONTHS) return _fromDate + 180 days;
        if (_duration == LicenseDuration.ONE_YEAR) return _fromDate + 365 days;
        
        revert("Invalid duration");
    }

    /**
     * @dev Check if a license is expired
     */
    function _isExpired(uint256 _licenseId) internal view returns (bool) {
        License memory license = licenses[_licenseId];
        
        if (license.duration == LicenseDuration.PERPETUAL) return false;
        
        return block.timestamp > license.expirationDate;
    }

    /**
     * @dev Get license details
     * @param _licenseId License ID
     * @return License struct
     */
    function getLicense(uint256 _licenseId) external view returns (License memory) {
        require(_licenseId > 0 && _licenseId <= licenseCount, "Invalid license ID");
        return licenses[_licenseId];
    }

    /**
     * @dev Get content pricing
     * @param _contentId Content ID
     * @return LicensePricing struct
     */
    function getContentPricing(uint256 _contentId) external view returns (LicensePricing memory) {
        return contentPricing[_contentId];
    }
}
