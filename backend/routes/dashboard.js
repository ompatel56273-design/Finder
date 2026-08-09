const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

// Dashboard stats — converted from 8 nested callbacks to Promise.all
router.get("/dashboard-stats", verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    const queries = [
      { key: "totalShops", sql: "SELECT COUNT(*) AS c FROM shop" },
      { key: "totalFood", sql: "SELECT COUNT(*) AS c FROM food_items" },
      { key: "totalArchitecture", sql: "SELECT COUNT(*) AS c FROM architecture_items" },
      { key: "totalTools", sql: "SELECT COUNT(*) AS c FROM tools_items" },
      { key: "totalElectric", sql: "SELECT COUNT(*) AS c FROM electric_items" },
      { key: "totalAgriculture", sql: "SELECT COUNT(*) AS c FROM agriculture_items" },
      { key: "totalMedical", sql: "SELECT COUNT(*) AS c FROM medical_items" },
      { key: "totalProduct", sql: "SELECT COUNT(*) AS c FROM product_items" },
    ];

    const results = await Promise.all(
      queries.map(
        (q) =>
          new Promise((resolve, reject) => {
            db.query(q.sql, (err, result) => {
              if (err) return reject(err);
              resolve({ [q.key]: result[0].c });
            });
          })
      )
    );

    const stats = Object.assign({}, ...results);
    res.json(stats);
  } catch (err) {
    logger.error("Dashboard stats error", { error: err.message });
    next(err);
  }
});

module.exports = router;
