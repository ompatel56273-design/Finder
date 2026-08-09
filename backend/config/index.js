require("dotenv").config();

// Fail fast if critical secrets are missing
if (!process.env.JWT_SECRET) {
  console.error("❌ FATAL: JWT_SECRET is not set in .env");
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  db: {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "om_db123",
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },

  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",

  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:5001",
};

