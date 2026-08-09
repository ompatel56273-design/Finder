const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-agriculture", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT a.*, i.image_name, i.image_path FROM agriculture_items a LEFT JOIN Images i ON a.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get agriculture error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-agriculture", verifyToken, verifyAdmin, (req, res) => {
  const { agriculture_ID, agriculture_name, agriculture_price, agriculture_size, agriculture_weight, agriculture_quantity, agriculture_companyname, agriculture_description, agriculture_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `INSERT INTO agriculture_items (agriculture_ID, agriculture_name, agriculture_price, agriculture_size, agriculture_weight, agriculture_quantity, agriculture_companyname, agriculture_description, agriculture_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [agriculture_ID, agriculture_name, agriculture_price, agriculture_size, agriculture_weight, agriculture_quantity, agriculture_companyname, agriculture_description, agriculture_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add agriculture error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Agriculture Added Successfully" });
    }
  );
});

router.put("/update-agriculture/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { agriculture_name, agriculture_price, agriculture_size, agriculture_weight, agriculture_quantity, agriculture_companyname, agriculture_description, agriculture_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `UPDATE agriculture_items SET agriculture_name=?, agriculture_price=?, agriculture_size=?, agriculture_weight=?, agriculture_quantity=?, agriculture_companyname=?, agriculture_description=?, agriculture_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE agriculture_ID=?`,
    [agriculture_name, agriculture_price, agriculture_size, agriculture_weight, agriculture_quantity, agriculture_companyname, agriculture_description, agriculture_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update agriculture error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Agriculture Updated Successfully" });
    }
  );
});

router.delete("/delete-agriculture/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM agriculture_items WHERE agriculture_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete agriculture error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
