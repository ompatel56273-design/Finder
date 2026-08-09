const logger = require("../utils/logger");
const config = require("../config");

/**
 * Centralized error handler — catches all unhandled errors.
 * NEVER exposes SQL errors or stack traces to clients in production.
 */
function errorHandler(err, req, res, next) {
  // Log the full error server-side
  logger.error("Unhandled Error", {
    method: req.method,
    url: req.originalUrl,
    error: err.message,
    stack: config.nodeEnv === "development" ? err.stack : undefined,
  });

  // Multer file size error
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large. Maximum size is 2MB" });
  }

  // Multer file type error
  if (err.message && err.message.includes("Only image files")) {
    return res.status(400).json({ message: err.message });
  }

  // Safe response — never expose internal errors
  const statusCode = err.statusCode || 500;
  const message =
    config.nodeEnv === "production"
      ? "Internal Server Error"
      : err.message || "Internal Server Error";

  res.status(statusCode).json({ message });
}

module.exports = errorHandler;
