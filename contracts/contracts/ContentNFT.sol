// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title ContentNFT
 * @dev ERC-721 NFT contract for content ownership with royalty support
 * @notice Each piece of content is minted as a unique NFT with automatic royalty distribution
 */
contract ContentNFT is ERC721URIStorage, ERC721Royalty, ReentrancyGuard, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;

    /// @notice Content metadata structure
    struct ContentMetadata {
        uint256 tokenId;
        address creator;
        string contentHash;      // IPFS hash of the actual content
        string metadataURI;      // Token URI with full metadata
        uint256 createdAt;
        uint256 price;
        bool isListed;
        string category;
        uint256 totalLicenses;   // Total number of licenses sold
    }

    // State variables
    mapping(uint256 => ContentMetadata) public contentData;
    mapping(string => bool) public contentHashExists;  // Prevent duplicate content
    mapping(address => uint256[]) private creatorTokens;
    
    uint256 public defaultRoyaltyPercentage = 250; // 2.5% in basis points (250/10000)
    uint256 public platformFee = 250; // 2.5% platform fee

    // Events
    event ContentMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string contentHash,
        string metadataURI,
        uint256 price,
        string category
    );

    event ContentListed(
        uint256 indexed tokenId,
        uint256 price,
        bool isListed
    );

    event RoyaltyPaid(
        uint256 indexed tokenId,
        address indexed creator,
        uint256 amount
    );

    event LicenseSold(
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 price
    );

    constructor() ERC721("ContentChain NFT", "CCNFT") {}

    /**
     * @dev Mint a new content NFT
     * @param _contentHash IPFS hash of the content
     * @param _metadataURI Token metadata URI
     * @param _price Initial price for licenses
     * @param _category Content category
     * @param _royaltyPercentage Custom royalty percentage (in basis points, e.g., 250 = 2.5%)
     */
    function mintContent(
        string memory _contentHash,
        string memory _metadataURI,
        uint256 _price,
        string memory _category,
        uint96 _royaltyPercentage
    ) external returns (uint256) {
        require(bytes(_contentHash).length > 0, "Content hash required");
        require(bytes(_metadataURI).length > 0, "Metadata URI required");
        require(!contentHashExists[_contentHash], "Content already exists");
        require(_price > 0, "Price must be greater than 0");
        require(_royaltyPercentage <= 1000, "Royalty cannot exceed 10%"); // Max 10%

        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        // Mint the NFT to the creator
        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, _metadataURI);

        // Set royalty info (creator gets royalty on secondary sales)
        _setTokenRoyalty(newTokenId, msg.sender, _royaltyPercentage);

        // Store content metadata
        contentData[newTokenId] = ContentMetadata({
            tokenId: newTokenId,
            creator: msg.sender,
            contentHash: _contentHash,
            metadataURI: _metadataURI,
            createdAt: block.timestamp,
            price: _price,
            isListed: true,
            category: _category,
            totalLicenses: 0
        });

        contentHashExists[_contentHash] = true;
        creatorTokens[msg.sender].push(newTokenId);

        emit ContentMinted(
            newTokenId,
            msg.sender,
            _contentHash,
            _metadataURI,
            _price,
            _category
        );

        return newTokenId;
    }

    /**
     * @dev Update content listing status and price
     * @param _tokenId Token ID to update
     * @param _price New price
     * @param _isListed Whether content should be listed
     */
    function updateListing(
        uint256 _tokenId,
        uint256 _price,
        bool _isListed
    ) external {
        require(_exists(_tokenId), "Token does not exist");
        require(ownerOf(_tokenId) == msg.sender, "Not the owner");
        
        ContentMetadata storage content = contentData[_tokenId];
        content.price = _price;
        content.isListed = _isListed;

        emit ContentListed(_tokenId, _price, _isListed);
    }

    /**
     * @dev Record a license sale (called by LicenseManager)
     * @param _tokenId Token ID
     */
    function recordLicenseSale(uint256 _tokenId, address _buyer) external {
        require(_exists(_tokenId), "Token does not exist");
        
        ContentMetadata storage content = contentData[_tokenId];
        content.totalLicenses++;

        emit LicenseSold(_tokenId, _buyer, content.price);
    }

    /**
     * @dev Get all tokens created by an address
     * @param _creator Creator address
     * @return Array of token IDs
     */
    function getCreatorTokens(address _creator) external view returns (uint256[] memory) {
        return creatorTokens[_creator];
    }

    /**
     * @dev Get content metadata by token ID
     * @param _tokenId Token ID
     * @return ContentMetadata struct
     */
    function getContentMetadata(uint256 _tokenId) external view returns (ContentMetadata memory) {
        require(_exists(_tokenId), "Token does not exist");
        return contentData[_tokenId];
    }

    /**
     * @dev Get all active (listed) content
     * @return Array of ContentMetadata
     */
    function getAllListedContent() external view returns (ContentMetadata[] memory) {
        uint256 listedCount = 0;
        
        // Count listed content
        for (uint256 i = 1; i <= _tokenIds.current(); i++) {
            if (_exists(i) && contentData[i].isListed) {
                listedCount++;
            }
        }

        ContentMetadata[] memory listedContent = new ContentMetadata[](listedCount);
        uint256 currentIndex = 0;

        // Populate array
        for (uint256 i = 1; i <= _tokenIds.current(); i++) {
            if (_exists(i) && contentData[i].isListed) {
                listedContent[currentIndex] = contentData[i];
                currentIndex++;
            }
        }

        return listedContent;
    }

    /**
     * @dev Check if content hash already exists
     * @param _contentHash Content hash to check
     * @return Boolean indicating if hash exists
     */
    function isContentDuplicate(string memory _contentHash) external view returns (bool) {
        return contentHashExists[_contentHash];
    }

    /**
     * @dev Get total number of minted tokens
     * @return Total token count
     */
    function getTotalTokens() external view returns (uint256) {
        return _tokenIds.current();
    }

    /**
     * @dev Update default royalty percentage
     * @param _royaltyPercentage New royalty percentage in basis points
     */
    function updateDefaultRoyalty(uint256 _royaltyPercentage) external onlyOwner {
        require(_royaltyPercentage <= 1000, "Royalty cannot exceed 10%");
        defaultRoyaltyPercentage = _royaltyPercentage;
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721URIStorage, ERC721Royalty)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Override required by Solidity for multiple inheritance
     */
    function _burn(uint256 tokenId) 
        internal 
        override(ERC721URIStorage, ERC721Royalty) 
    {
        super._burn(tokenId);
    }
}
