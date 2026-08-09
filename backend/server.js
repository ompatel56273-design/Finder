const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const config = require("./config");
const logger = require("./utils/logger");
const { apiLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// ══════════════════════════════════════════════════════════
// SECURITY MIDDLEWARE
// ══════════════════════════════════════════════════════════

// Helmet — sets secure HTTP headers
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// CORS — restrict to frontend origin
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

// Body parsers with size limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// General rate limiter
app.use(apiLimiter);

// ══════════════════════════════════════════════════════════
// STATIC FILES
// ══════════════════════════════════════════════════════════

app.use("/images", express.static(path.join(__dirname, "Images")));

// ══════════════════════════════════════════════════════════
// ROUTES
// ══════════════════════════════════════════════════════════

app.use(require("./routes/auth"));
app.use(require("./routes/shop"));
app.use(require("./routes/food"));
app.use(require("./routes/architecture"));
app.use(require("./routes/tools"));
app.use(require("./routes/electric"));
app.use(require("./routes/agriculture"));
app.use(require("./routes/medical"));
app.use(require("./routes/product"));
app.use(require("./routes/image"));
app.use(require("./routes/search"));
app.use(require("./routes/address"));
// encrypt route removed for security
app.use(require("./routes/dashboard"));
app.use(require("./routes/scan"));
app.use(require("./routes/platform"));

// ══════════════════════════════════════════════════════════
// ERROR HANDLING
// ══════════════════════════════════════════════════════════

app.use(errorHandler);

// ══════════════════════════════════════════════════════════
// START SERVER
// ══════════════════════════════════════════════════════════

app.listen(config.port, () => {
  logger.info(`🚀 Server Running on Port ${config.port} [${config.nodeEnv}]`);
});