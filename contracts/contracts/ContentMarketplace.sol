// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ContentMarketplace
 * @dev A decentralized content licensing marketplace built on Ethereum
 * @notice Upload content to IPFS and sell licenses with automated royalty distribution
 */
contract ContentMarketplace is ReentrancyGuard, Ownable {
    
    /// @notice License types available for content
    enum LicenseType {
        PERSONAL,    // For personal use only
        COMMERCIAL,  // For commercial use
        EXCLUSIVE    // Exclusive rights to the buyer
    }

    /// @notice Content metadata structure
    struct Content {
        uint256 id;
        address creator;
        string ipfsHash;        // IPFS hash of the actual content file
        string metadataHash;    // IPFS hash of the metadata JSON
        string title;
        uint256 price;
        LicenseType licenseType;
        uint256 totalSales;
        bool isActive;
        uint256 createdAt;
    }

    /// @notice Purchase record structure
    struct Purchase {
        uint256 contentId;
        address buyer;
        uint256 timestamp;
        uint256 price;
    }

    // State variables
    uint256 public contentCount;
    uint256 public purchaseCount;
    uint256 public platformFee = 10; // 10% platform fee
    
    // Mappings
    mapping(uint256 => Content) public contents;
    mapping(uint256 => Purchase) public purchases;
    mapping(address => uint256) public creatorEarnings;
    mapping(uint256 => mapping(address => bool)) public hasLicense;
    mapping(address => uint256[]) private creatorContentIds;

    // Events
    event ContentUploaded(
        uint256 indexed contentId,
        address indexed creator,
        string ipfsHash,
        string title,
        uint256 price,
        LicenseType licenseType
    );

    event LicensePurchased(
        uint256 indexed contentId,
        address indexed buyer,
        address indexed creator,
        uint256 price,
        uint256 timestamp
    );

    event Withdrawal(
        address indexed creator,
        uint256 amount
    );

    event ContentStatusToggled(
        uint256 indexed contentId,
        bool isActive
    );

    event PlatformFeeUpdated(
        uint256 oldFee,
        uint256 newFee
    );

    /**
     * @dev Upload new content to the marketplace
     * @param _ipfsHash IPFS hash of the content file
     * @param _metadataHash IPFS hash of the metadata JSON
     * @param _title Title of the content
     * @param _price Price in wei for the license
     * @param _licenseType Type of license (0=PERSONAL, 1=COMMERCIAL, 2=EXCLUSIVE)
     */
    function uploadContent(
        string memory _ipfsHash,
        string memory _metadataHash,
        string memory _title,
        uint256 _price,
        LicenseType _licenseType
    ) external {
        require(bytes(_ipfsHash).length > 0, "IPFS hash is required");
        require(bytes(_metadataHash).length > 0, "Metadata hash is required");
        require(bytes(_title).length > 0, "Title is required");
        require(_price > 0, "Price must be greater than 0");

        contentCount++;

        contents[contentCount] = Content({
            id: contentCount,
            creator: msg.sender,
            ipfsHash: _ipfsHash,
            metadataHash: _metadataHash,
            title: _title,
            price: _price,
            licenseType: _licenseType,
            totalSales: 0,
            isActive: true,
            createdAt: block.timestamp
        });

        creatorContentIds[msg.sender].push(contentCount);

        emit ContentUploaded(
            contentCount,
            msg.sender,
            _ipfsHash,
            _title,
            _price,
            _licenseType
        );
    }

    /**
     * @dev Purchase a license for content
     * @param _contentId ID of the content to purchase
     */
    function purchaseLicense(uint256 _contentId) external payable nonReentrant {
        require(_contentId > 0 && _contentId <= contentCount, "Invalid content ID");
        
        Content storage content = contents[_contentId];
        
        require(content.isActive, "Content is not active");
        require(msg.value == content.price, "Incorrect payment amount");
        require(!hasLicense[_contentId][msg.sender], "Already owns this license");
        require(msg.sender != content.creator, "Creator cannot purchase own content");

        // Calculate platform fee and creator payment
        uint256 platformAmount = (msg.value * platformFee) / 100;
        uint256 creatorAmount = msg.value - platformAmount;

        // Update state
        hasLicense[_contentId][msg.sender] = true;
        content.totalSales++;
        creatorEarnings[content.creator] += creatorAmount;
        
        purchaseCount++;
        purchases[purchaseCount] = Purchase({
            contentId: _contentId,
            buyer: msg.sender,
            timestamp: block.timestamp,
            price: msg.value
        });

        emit LicensePurchased(
            _contentId,
            msg.sender,
            content.creator,
            msg.value,
            block.timestamp
        );
    }

    /**
     * @dev Withdraw accumulated earnings
     */
    function withdraw() external nonReentrant {
        uint256 earnings = creatorEarnings[msg.sender];
        require(earnings > 0, "No earnings to withdraw");

        creatorEarnings[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: earnings}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(msg.sender, earnings);
    }

    /**
     * @dev Get all content created by a specific creator
     * @param _creator Address of the creator
     * @return Array of Content structs
     */
    function getCreatorContent(address _creator) external view returns (Content[] memory) {
        uint256[] memory contentIds = creatorContentIds[_creator];
        Content[] memory creatorContent = new Content[](contentIds.length);

        for (uint256 i = 0; i < contentIds.length; i++) {
            creatorContent[i] = contents[contentIds[i]];
        }

        return creatorContent;
    }

    /**
     * @dev Toggle content active status (only by creator)
     * @param _contentId ID of the content
     */
    function toggleContentStatus(uint256 _contentId) external {
        require(_contentId > 0 && _contentId <= contentCount, "Invalid content ID");
        
        Content storage content = contents[_contentId];
        require(msg.sender == content.creator, "Only creator can toggle status");

        content.isActive = !content.isActive;

        emit ContentStatusToggled(_contentId, content.isActive);
    }

    /**
     * @dev Get all active content in the marketplace
     * @return Array of active Content structs
     */
    function getAllActiveContent() external view returns (Content[] memory) {
        uint256 activeCount = 0;
        
        // Count active content
        for (uint256 i = 1; i <= contentCount; i++) {
            if (contents[i].isActive) {
                activeCount++;
            }
        }

        Content[] memory activeContent = new Content[](activeCount);
        uint256 currentIndex = 0;

        // Populate array with active content
        for (uint256 i = 1; i <= contentCount; i++) {
            if (contents[i].isActive) {
                activeContent[currentIndex] = contents[i];
                currentIndex++;
            }
        }

        return activeContent;
    }

    /**
     * @dev Update platform fee (only owner)
     * @param _newFee New platform fee percentage
     */
    function updatePlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 20, "Fee cannot exceed 20%");
        
        uint256 oldFee = platformFee;
        platformFee = _newFee;

        emit PlatformFeeUpdated(oldFee, _newFee);
    }

    /**
     * @dev Withdraw platform fees (only owner)
     */
    function withdrawPlatformFees() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        
        // Calculate total creator earnings
        uint256 totalCreatorEarnings = 0;
        for (uint256 i = 1; i <= contentCount; i++) {
            address creator = contents[i].creator;
            totalCreatorEarnings += creatorEarnings[creator];
        }

        uint256 platformBalance = balance - totalCreatorEarnings;
        require(platformBalance > 0, "No platform fees to withdraw");

        (bool success, ) = payable(owner()).call{value: platformBalance}("");
        require(success, "Platform withdrawal failed");
    }

    /**
     * @dev Get content by ID
     * @param _contentId ID of the content
     * @return Content struct
     */
    function getContent(uint256 _contentId) external view returns (Content memory) {
        require(_contentId > 0 && _contentId <= contentCount, "Invalid content ID");
        return contents[_contentId];
    }

    /**
     * @dev Check if address has license for content
     * @param _contentId ID of the content
     * @param _user Address to check
     * @return Boolean indicating ownership
     */
    function checkLicense(uint256 _contentId, address _user) external view returns (bool) {
        return hasLicense[_contentId][_user];
    }

    /**
     * @dev Get contract balance
     * @return Contract balance in wei
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
