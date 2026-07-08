const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const { uploadFile, uploadMetadata, getGatewayUrl } = require("./pinata");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images, videos, audio, documents, and JSON
    const allowedMimes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/webm",
      "audio/mpeg",
      "audio/wav",
      "application/pdf",
      "application/zip",
      "application/json",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only images, videos, audio, documents, and JSON are allowed."
        )
      );
    }
  },
});

/**
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "ContentChain Backend API",
  });
});

/**
 * Upload content to IPFS via Pinata
 * @route POST /api/upload
 * @body {file, title, description, creator, licenseType}
 * @returns {ipfsHash, metadataHash, ipfsUrl}
 */
app.post("/api/upload", upload.single("file"), async (req, res) => {
  let filePath = null;

  try {
    // Validate file upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No file uploaded",
      });
    }

    filePath = req.file.path;

    // Extract metadata (optional for simple image uploads like profile pictures)
    const { title, description, creator, licenseType, uploadType } = req.body;

    // Check if this is a simple file upload (like profile picture) or content upload
    const isSimpleUpload =
      uploadType === "profile" ||
      (!title && !description && !creator && licenseType === undefined);

    console.log("📤 Uploading file to IPFS...");
    console.log(`   File: ${req.file.originalname}`);
    console.log(`   Size: ${(req.file.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Type: ${req.file.mimetype}`);
    console.log(
      `   Upload Type: ${
        isSimpleUpload ? "Simple (Profile/Image)" : "Content with Metadata"
      }`
    );

    // Upload file to Pinata with appropriate metadata
    const fileMetadata = {
      name: title || req.file.originalname,
      keyvalues: {
        uploadType: isSimpleUpload ? "profile" : "content",
        uploadedAt: new Date().toISOString(),
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        ...(creator && { creator }),
      },
    };

    const ipfsHash = await uploadFile(filePath, fileMetadata);
    console.log(`✅ File uploaded to IPFS: ${ipfsHash}`);

    let metadataHash = null;

    // Only create and upload metadata JSON for content uploads (not simple file uploads)
    if (!isSimpleUpload) {
      // Validate required metadata for content uploads
      if (!title || !description || !creator || licenseType === undefined) {
        // Clean up uploaded file
        fs.unlinkSync(filePath);
        return res.status(400).json({
          success: false,
          error:
            "Missing required metadata fields for content upload. Required: title, description, creator, licenseType",
        });
      }

      const metadata = {
        title,
        description,
        creator,
        licenseType: parseInt(licenseType),
        contentHash: ipfsHash,
        contentUrl: getGatewayUrl(ipfsHash),
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        fileName: req.file.originalname,
        createdAt: new Date().toISOString(),
      };

      console.log("📤 Uploading metadata to IPFS...");
      metadataHash = await uploadMetadata(metadata);
      console.log(`✅ Metadata uploaded to IPFS: ${metadataHash}`);
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);
    console.log("🗑️  Temporary file cleaned up");

    // Return success response
    res.json({
      success: true,
      data: {
        ipfsHash,
        IpfsHash: ipfsHash, // Alternative casing for compatibility
        metadataHash,
        ipfsUrl: getGatewayUrl(ipfsHash),
        ...(metadataHash && { metadataUrl: getGatewayUrl(metadataHash) }),
      },
    });
  } catch (error) {
    console.error("❌ Upload error:", error);

    // Clean up file if it exists
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log("🗑️  Temporary file cleaned up after error");
      } catch (cleanupError) {
        console.error("Error cleaning up file:", cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      error: error.message || "Failed to upload to IPFS",
    });
  }
});

/**
 * Get file info from IPFS hash
 * @route GET /api/content/:hash
 */
app.get("/api/content/:hash", async (req, res) => {
  try {
    const { hash } = req.params;

    if (!hash) {
      return res.status(400).json({
        success: false,
        error: "IPFS hash is required",
      });
    }

    res.json({
      success: true,
      data: {
        hash,
        url: getGatewayUrl(hash),
      },
    });
  } catch (error) {
    console.error("Error getting content:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to get content",
    });
  }
});

/**
 * Error handling middleware
 */
app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        error: "File size exceeds 50MB limit",
      });
    }
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }

  res.status(500).json({
    success: false,
    error: error.message || "Internal server error",
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🚀 ContentChain Backend API");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
});

module.exports = app;
