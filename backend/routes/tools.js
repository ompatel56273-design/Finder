const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-tools", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT t.*, i.image_name, i.image_path FROM tools_items t LEFT JOIN Images i ON t.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get tools error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-tool", verifyToken, verifyAdmin, (req, res) => {
  const { tool_ID, tool_name, tool_price, tool_size, tool_weight, tool_quantity, tool_companyname, tool_description, tool_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `INSERT INTO tools_items (tool_ID, tool_name, tool_price, tool_size, tool_weight, tool_quantity, tool_companyname, tool_description, tool_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [tool_ID, tool_name, tool_price, tool_size, tool_weight, tool_quantity, tool_companyname, tool_description, tool_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add tool error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Tool Added Successfully" });
    }
  );
});

router.put("/update-tool/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { tool_name, tool_price, tool_size, tool_weight, tool_quantity, tool_companyname, tool_description, tool_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `UPDATE tools_items SET tool_name=?, tool_price=?, tool_size=?, tool_weight=?, tool_quantity=?, tool_companyname=?, tool_description=?, tool_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE tool_ID=?`,
    [tool_name, tool_price, tool_size, tool_weight, tool_quantity, tool_companyname, tool_description, tool_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update tool error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Tool Updated Successfully" });
    }
  );
});

router.delete("/delete-tool/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM tools_items WHERE tool_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete tool error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
