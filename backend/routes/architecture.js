const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-architecture", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT a.*, i.image_name, i.image_path FROM architecture_items a LEFT JOIN Images i ON a.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get architecture error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-architecture", verifyToken, verifyAdmin, (req, res) => {
  const { architecture_ID, architecture_name, architecture_price, architecture_size, architecture_weight, architecture_color, architecture_quantity, architecture_companyname, architecture_description, architecture_discount, shop_ID, image_ID, add_ID } = req.body;

  db.query(
    `INSERT INTO architecture_items (architecture_ID, architecture_name, architecture_price, architecture_size, architecture_weight, architecture_color, architecture_quantity, architecture_companyname, architecture_description, architecture_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [architecture_ID, architecture_name, architecture_price, architecture_size, architecture_weight, architecture_color, architecture_quantity, architecture_companyname, architecture_description, architecture_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add architecture error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Architecture Added Successfully" });
    }
  );
});

router.put("/update-architecture/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { architecture_name, architecture_price, architecture_size, architecture_weight, architecture_color, architecture_quantity, architecture_companyname, architecture_description, architecture_discount, shop_ID, image_ID, add_ID } = req.body;

  db.query(
    `UPDATE architecture_items SET architecture_name=?, architecture_price=?, architecture_size=?, architecture_weight=?, architecture_color=?, architecture_quantity=?, architecture_companyname=?, architecture_description=?, architecture_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE architecture_ID=?`,
    [architecture_name, architecture_price, architecture_size, architecture_weight, architecture_color, architecture_quantity, architecture_companyname, architecture_description, architecture_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update architecture error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Architecture Updated Successfully" });
    }
  );
});

router.delete("/delete-architecture/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM architecture_items WHERE architecture_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete architecture error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
