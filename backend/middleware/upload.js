const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

// Allowed image MIME types
const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

// Secure disk storage
const imageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "Images/");
  },
  filename: function (req, file, cb) {
    const { image_ID, image_name } = req.body;
    const ext = path.extname(file.originalname).toLowerCase();
    // Sanitize name — only allow alphanumeric, dash, underscore
    const safeName = (image_name || "image").replace(/[^a-zA-Z0-9_-]/g, "-");
    // Prevent path traversal
    const cleanName = path.basename(`${image_ID}-${safeName}${ext}`);
    cb(null, cleanName);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (JPEG, PNG, WebP, GIF) are allowed"), false);
  }
};

// Image upload middleware — used for admin image uploads
const imageUpload = multer({
  storage: imageStorage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// Memory storage for AI scan (forwards to Python service)
const scanUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB for scan
});

module.exports = { imageUpload, scanUpload };
