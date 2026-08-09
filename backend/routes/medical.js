const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-medical", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT m.*, i.image_name, i.image_path FROM medical_items m LEFT JOIN Images i ON m.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get medical error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-medical", verifyToken, verifyAdmin, (req, res) => {
  const { med_ID, med_name, med_price, med_size, med_quantity, med_companyname, med_warning_sign, med_description, med_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `INSERT INTO medical_items (med_ID, med_name, med_price, med_size, med_quantity, med_companyname, med_warning_sign, med_description, med_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [med_ID, med_name, med_price, med_size, med_quantity, med_companyname, med_warning_sign, med_description, med_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add medical error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Medical Item Added Successfully" });
    }
  );
});

router.put("/update-medical/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { med_name, med_price, med_size, med_quantity, med_companyname, med_warning_sign, med_description, med_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `UPDATE medical_items SET med_name=?, med_price=?, med_size=?, med_quantity=?, med_companyname=?, med_warning_sign=?, med_description=?, med_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE med_ID=?`,
    [med_name, med_price, med_size, med_quantity, med_companyname, med_warning_sign, med_description, med_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update medical error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Medical Updated Successfully" });
    }
  );
});

router.delete("/delete-medical/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM medical_items WHERE med_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete medical error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
