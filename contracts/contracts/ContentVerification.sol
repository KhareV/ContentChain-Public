// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ContentVerification
 * @dev Handles content verification, duplicate detection, and creator verification badges
 * @notice Prevents duplicate content uploads and manages verification status
 */
contract ContentVerification is Ownable {
    
    /// @notice Verification status levels
    enum VerificationLevel {
        UNVERIFIED,     // Default state
        BASIC,          // Basic verification passed
        VERIFIED,       // Fully verified creator
        PREMIUM         // Premium/KYC verified creator
    }

    /// @notice Content verification record
    struct ContentRecord {
        uint256 contentId;
        address creator;
        string contentHash;         // SHA256 or IPFS hash
        uint256 uploadTimestamp;
        bool isVerified;
        bool isFlagged;            // Flagged for review
        uint256 flagCount;
        string category;
    }

    /// @notice Creator verification record
    struct CreatorVerification {
        address creator;
        VerificationLevel level;
        string verificationProof;   // IPFS hash of verification documents
        uint256 verifiedAt;
        bool isActive;
        uint256 contentCount;
        uint256 totalReports;
    }

    /// @notice Content report structure
    struct Report {
        uint256 reportId;
        uint256 contentId;
        address reporter;
        string reason;
        uint256 timestamp;
        bool resolved;
    }

    // State variables
    uint256 public contentRecordCount;
    uint256 public reportCount;
    uint256 public verifiedCreatorCount;
    uint256 public flagThreshold = 5; // Number of flags before auto-review

    // Mappings
    mapping(uint256 => ContentRecord) public contentRecords;
    mapping(string => uint256) public contentHashToId;  // Prevent duplicates
    mapping(string => bool) public contentHashExists;
    mapping(address => CreatorVerification) public creatorVerifications;
    mapping(uint256 => Report) public reports;
    mapping(uint256 => address[]) private contentReporters;
    mapping(address => uint256[]) private creatorContent;
    mapping(address => bool) public verifiers; // Authorized verifiers

    // Events
    event ContentRegistered(
        uint256 indexed contentId,
        address indexed creator,
        string contentHash,
        string category
    );

    event ContentFlagged(
        uint256 indexed contentId,
        address indexed reporter,
        uint256 flagCount
    );

    event ContentReportFiled(
        uint256 indexed reportId,
        uint256 indexed contentId,
        address indexed reporter,
        string reason
    );

    event CreatorVerified(
        address indexed creator,
        VerificationLevel level,
        uint256 timestamp
    );

    event VerificationRevoked(
        address indexed creator,
        string reason
    );

    event DuplicateDetected(
        string contentHash,
        address indexed originalCreator,
        address indexed duplicateAttempt
    );

    event ReportResolved(
        uint256 indexed reportId,
        bool actionTaken
    );

    modifier onlyVerifier() {
        require(verifiers[msg.sender] || msg.sender == owner(), "Not authorized verifier");
        _;
    }

    constructor() {
        verifiers[msg.sender] = true; // Owner is default verifier
    }

    /**
     * @dev Register new content for verification
     * @param _contentId Content ID from ContentNFT or ContentMarketplace
     * @param _creator Creator address
     * @param _contentHash Content hash for duplicate detection
     * @param _category Content category
     */
    function registerContent(
        uint256 _contentId,
        address _creator,
        string memory _contentHash,
        string memory _category
    ) external {
        require(bytes(_contentHash).length > 0, "Content hash required");
        require(_creator != address(0), "Invalid creator address");

        // Check for duplicate content
        if (contentHashExists[_contentHash]) {
            uint256 originalContentId = contentHashToId[_contentHash];
            address originalCreator = contentRecords[originalContentId].creator;
            
            emit DuplicateDetected(_contentHash, originalCreator, _creator);
            revert("Duplicate content detected");
        }

        contentRecordCount++;

        contentRecords[contentRecordCount] = ContentRecord({
            contentId: _contentId,
            creator: _creator,
            contentHash: _contentHash,
            uploadTimestamp: block.timestamp,
            isVerified: false,
            isFlagged: false,
            flagCount: 0,
            category: _category
        });

        contentHashExists[_contentHash] = true;
        contentHashToId[_contentHash] = contentRecordCount;
        creatorContent[_creator].push(contentRecordCount);

        // Auto-verify if creator is verified
        if (creatorVerifications[_creator].level >= VerificationLevel.VERIFIED) {
            contentRecords[contentRecordCount].isVerified = true;
        }

        // Update creator stats
        if (creatorVerifications[_creator].creator != address(0)) {
            creatorVerifications[_creator].contentCount++;
        }

        emit ContentRegistered(contentRecordCount, _creator, _contentHash, _category);
    }

    /**
     * @dev Flag content for review
     * @param _contentId Content record ID
     * @param _reason Reason for flagging
     */
    function flagContent(uint256 _contentId, string memory _reason) external {
        require(_contentId > 0 && _contentId <= contentRecordCount, "Invalid content ID");
        
        ContentRecord storage record = contentRecords[_contentId];
        require(!record.isFlagged, "Content already flagged");

        // Prevent duplicate reports from same user
        address[] memory reporters = contentReporters[_contentId];
        for (uint256 i = 0; i < reporters.length; i++) {
            require(reporters[i] != msg.sender, "Already reported this content");
        }

        // Create report
        reportCount++;
        reports[reportCount] = Report({
            reportId: reportCount,
            contentId: _contentId,
            reporter: msg.sender,
            reason: _reason,
            timestamp: block.timestamp,
            resolved: false
        });

        contentReporters[_contentId].push(msg.sender);
        record.flagCount++;

        // Auto-flag if threshold reached
        if (record.flagCount >= flagThreshold) {
            record.isFlagged = true;
        }

        emit ContentReportFiled(reportCount, _contentId, msg.sender, _reason);
        emit ContentFlagged(_contentId, msg.sender, record.flagCount);
    }

    /**
     * @dev Request creator verification
     * @param _verificationProof IPFS hash of verification documents
     */
    function requestVerification(string memory _verificationProof) external {
        require(bytes(_verificationProof).length > 0, "Verification proof required");
        
        CreatorVerification storage verification = creatorVerifications[msg.sender];
        
        if (verification.creator == address(0)) {
            // First time verification request
            creatorVerifications[msg.sender] = CreatorVerification({
                creator: msg.sender,
                level: VerificationLevel.UNVERIFIED,
                verificationProof: _verificationProof,
                verifiedAt: 0,
                isActive: true,
                contentCount: 0,
                totalReports: 0
            });
        } else {
            // Update verification proof
            verification.verificationProof = _verificationProof;
        }
    }

    /**
     * @dev Verify a creator (only authorized verifiers)
     * @param _creator Creator address to verify
     * @param _level Verification level to grant
     */
    function verifyCreator(address _creator, VerificationLevel _level) external onlyVerifier {
        require(_creator != address(0), "Invalid creator address");
        require(_level != VerificationLevel.UNVERIFIED, "Cannot verify as unverified");

        CreatorVerification storage verification = creatorVerifications[_creator];
        
        if (verification.creator == address(0)) {
            // Create new verification record
            creatorVerifications[_creator] = CreatorVerification({
                creator: _creator,
                level: _level,
                verificationProof: "",
                verifiedAt: block.timestamp,
                isActive: true,
                contentCount: 0,
                totalReports: 0
            });
            verifiedCreatorCount++;
        } else {
            // Update existing verification
            if (verification.level == VerificationLevel.UNVERIFIED) {
                verifiedCreatorCount++;
            }
            verification.level = _level;
            verification.verifiedAt = block.timestamp;
            verification.isActive = true;
        }

        // Auto-verify all creator's existing content
        uint256[] memory creatorContentIds = creatorContent[_creator];
        for (uint256 i = 0; i < creatorContentIds.length; i++) {
            contentRecords[creatorContentIds[i]].isVerified = true;
        }

        emit CreatorVerified(_creator, _level, block.timestamp);
    }

    /**
     * @dev Revoke creator verification
     * @param _creator Creator address
     * @param _reason Reason for revocation
     */
    function revokeVerification(address _creator, string memory _reason) external onlyVerifier {
        CreatorVerification storage verification = creatorVerifications[_creator];
        require(verification.level != VerificationLevel.UNVERIFIED, "Creator not verified");

        verification.level = VerificationLevel.UNVERIFIED;
        verification.isActive = false;

        if (verifiedCreatorCount > 0) {
            verifiedCreatorCount--;
        }

        emit VerificationRevoked(_creator, _reason);
    }

    /**
     * @dev Resolve a content report
     * @param _reportId Report ID
     * @param _actionTaken Whether action was taken against the content
     */
    function resolveReport(uint256 _reportId, bool _actionTaken) external onlyVerifier {
        require(_reportId > 0 && _reportId <= reportCount, "Invalid report ID");
        
        Report storage report = reports[_reportId];
        require(!report.resolved, "Report already resolved");

        report.resolved = true;

        if (_actionTaken) {
            ContentRecord storage record = contentRecords[report.contentId];
            record.isFlagged = true;
            
            // Increase creator's total reports
            address creator = record.creator;
            if (creatorVerifications[creator].creator != address(0)) {
                creatorVerifications[creator].totalReports++;
            }
        }

        emit ReportResolved(_reportId, _actionTaken);
    }

    /**
     * @dev Check if content hash is duplicate
     * @param _contentHash Content hash to check
     * @return isDuplicate Boolean indicating if content is duplicate
     * @return originalContentId Original content ID if duplicate
     */
    function checkDuplicate(string memory _contentHash) 
        external 
        view 
        returns (bool isDuplicate, uint256 originalContentId) 
    {
        isDuplicate = contentHashExists[_contentHash];
        originalContentId = isDuplicate ? contentHashToId[_contentHash] : 0;
    }

    /**
     * @dev Get creator verification status
     * @param _creator Creator address
     * @return CreatorVerification struct
     */
    function getCreatorVerification(address _creator) 
        external 
        view 
        returns (CreatorVerification memory) 
    {
        return creatorVerifications[_creator];
    }

    /**
     * @dev Check if creator is verified (any level)
     * @param _creator Creator address
     * @return Boolean indicating verification status
     */
    function isCreatorVerified(address _creator) external view returns (bool) {
        return creatorVerifications[_creator].level >= VerificationLevel.BASIC;
    }

    /**
     * @dev Get content verification status
     * @param _contentId Content record ID
     * @return ContentRecord struct
     */
    function getContentRecord(uint256 _contentId) 
        external 
        view 
        returns (ContentRecord memory) 
    {
        require(_contentId > 0 && _contentId <= contentRecordCount, "Invalid content ID");
        return contentRecords[_contentId];
    }

    /**
     * @dev Get all content by creator
     * @param _creator Creator address
     * @return Array of content record IDs
     */
    function getCreatorContent(address _creator) external view returns (uint256[] memory) {
        return creatorContent[_creator];
    }

    /**
     * @dev Get all reports for a content
     * @param _contentId Content record ID
     * @return Array of Report structs
     */
    function getContentReports(uint256 _contentId) external view returns (Report[] memory) {
        require(_contentId > 0 && _contentId <= contentRecordCount, "Invalid content ID");
        
        // Count reports for this content
        uint256 reportCountForContent = 0;
        for (uint256 i = 1; i <= reportCount; i++) {
            if (reports[i].contentId == _contentId) {
                reportCountForContent++;
            }
        }

        Report[] memory contentReports = new Report[](reportCountForContent);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= reportCount; i++) {
            if (reports[i].contentId == _contentId) {
                contentReports[currentIndex] = reports[i];
                currentIndex++;
            }
        }

        return contentReports;
    }

    /**
     * @dev Get all pending reports
     * @return Array of unresolved Report structs
     */
    function getPendingReports() external view returns (Report[] memory) {
        uint256 pendingCount = 0;
        
        // Count pending reports
        for (uint256 i = 1; i <= reportCount; i++) {
            if (!reports[i].resolved) {
                pendingCount++;
            }
        }

        Report[] memory pendingReports = new Report[](pendingCount);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= reportCount; i++) {
            if (!reports[i].resolved) {
                pendingReports[currentIndex] = reports[i];
                currentIndex++;
            }
        }

        return pendingReports;
    }

    /**
     * @dev Add authorized verifier
     * @param _verifier Address to authorize
     */
    function addVerifier(address _verifier) external onlyOwner {
        require(_verifier != address(0), "Invalid address");
        verifiers[_verifier] = true;
    }

    /**
     * @dev Remove authorized verifier
     * @param _verifier Address to remove
     */
    function removeVerifier(address _verifier) external onlyOwner {
        verifiers[_verifier] = false;
    }

    /**
     * @dev Update flag threshold
     * @param _threshold New flag threshold
     */
    function updateFlagThreshold(uint256 _threshold) external onlyOwner {
        require(_threshold > 0, "Threshold must be greater than 0");
        flagThreshold = _threshold;
    }

    /**
     * @dev Get flagged content list
     * @return Array of flagged ContentRecord structs
     */
    function getFlaggedContent() external view returns (ContentRecord[] memory) {
        uint256 flaggedCount = 0;
        
        for (uint256 i = 1; i <= contentRecordCount; i++) {
            if (contentRecords[i].isFlagged) {
                flaggedCount++;
            }
        }

        ContentRecord[] memory flagged = new ContentRecord[](flaggedCount);
        uint256 currentIndex = 0;

        for (uint256 i = 1; i <= contentRecordCount; i++) {
            if (contentRecords[i].isFlagged) {
                flagged[currentIndex] = contentRecords[i];
                currentIndex++;
            }
        }

        return flagged;
    }
}
