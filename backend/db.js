const mysql = require("mysql2");
const config = require("./config");
const logger = require("./utils/logger");

// Use connection POOL instead of single connection (production-ready)
const pool = mysql.createPool({
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    logger.error("Database Connection Failed", { error: err.message });
  } else {
    logger.info("MySQL Connected (Pool)");
    connection.release();
  }
});

module.exports = pool;