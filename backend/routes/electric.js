const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-electric", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT e.*, i.image_name, i.image_path FROM electric_items e LEFT JOIN Images i ON e.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get electric error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-electric", verifyToken, verifyAdmin, (req, res) => {
  const { ele_ID, ele_name, ele_price, ele_size, ele_weight, ele_quantity, ele_companyname, ele_AC_DC, ele_description, ele_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `INSERT INTO electric_items (ele_ID, ele_name, ele_price, ele_size, ele_weight, ele_quantity, ele_companyname, ele_AC_DC, ele_description, ele_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [ele_ID, ele_name, ele_price, ele_size, ele_weight, ele_quantity, ele_companyname, ele_AC_DC, ele_description, ele_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add electric error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Electric Item Added Successfully" });
    }
  );
});

router.put("/update-electric/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { ele_name, ele_price, ele_size, ele_weight, ele_quantity, ele_companyname, ele_AC_DC, ele_description, ele_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `UPDATE electric_items SET ele_name=?, ele_price=?, ele_size=?, ele_weight=?, ele_quantity=?, ele_companyname=?, ele_AC_DC=?, ele_description=?, ele_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE ele_ID=?`,
    [ele_name, ele_price, ele_size, ele_weight, ele_quantity, ele_companyname, ele_AC_DC, ele_description, ele_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update electric error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Electric Updated Successfully" });
    }
  );
});

router.delete("/delete-electric/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM electric_items WHERE ele_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete electric error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
