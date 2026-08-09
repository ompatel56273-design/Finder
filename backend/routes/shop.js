const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");
const { validate } = require("../middleware/validate");

router.post("/add-shop", verifyToken, verifyAdmin, validate("addShop"), (req, res) => {
  const { shop_ID, shop_name, shop_ownername, shop_phonenumber, shop_address } = req.body;

  db.query(
    "INSERT INTO shop VALUES (?, ?, ?, ?, ?)",
    [shop_ID, shop_name, shop_ownername, shop_phonenumber, shop_address],
    (err) => {
      if (err) {
        logger.error("Add shop error", { error: err.message });
        return res.status(500).json({ message: "Insert Failed" });
      }
      res.json({ message: "Shop Added" });
    }
  );
});

router.get("/get-shops", verifyToken, verifyAdmin, (req, res) => {
  db.query("SELECT * FROM shop", (err, result) => {
    if (err) {
      logger.error("Get shops error", { error: err.message });
      return res.status(500).json({ message: "Fetch Failed" });
    }
    res.json(result);
  });
});

router.put("/update-shop/:id", verifyToken, verifyAdmin, (req, res) => {
  const { shop_name, shop_ownername, shop_phonenumber, shop_address } = req.body;

  db.query(
    `UPDATE shop SET shop_name=?, shop_ownername=?, shop_phonenumber=?, shop_address=? WHERE shop_ID=?`,
    [shop_name, shop_ownername, shop_phonenumber, shop_address, req.params.id],
    (err) => {
      if (err) {
        logger.error("Update shop error", { error: err.message });
        return res.status(500).json({ message: "Update Failed" });
      }
      res.json({ message: "Updated" });
    }
  );
});

router.delete("/delete-shop/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM shop WHERE shop_ID=?", [req.params.id], (err) => {
    if (err) {
      logger.error("Delete shop error", { error: err.message });
      return res.status(500).json({ message: "Delete Failed" });
    }
    res.json({ message: "Deleted" });
  });
});

module.exports = router;
