const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.post("/add-food", verifyToken, verifyAdmin, (req, res) => {
  const { food_ID, food_name, food_price, food_size, food_weight, food_calorie, food_quantity, food_companyname, food_description, food_discount, shop_ID, image_ID, add_ID } = req.body;

  db.query(
    `INSERT INTO food_items (food_ID, food_name, food_price, food_size, food_weight, food_calorie, food_quantity, food_companyname, food_description, food_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [food_ID, food_name, food_price, food_size, food_weight, food_calorie, food_quantity, food_companyname, food_description, food_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add food error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Food Added Successfully" });
    }
  );
});

router.get("/get-food", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT f.*, i.image_name, i.image_path FROM food_items f LEFT JOIN Images i ON f.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get food error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.put("/update-food/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { shop_ID, food_name, food_price, food_size, food_weight, food_calorie, food_quantity, food_companyname, food_description, food_discount, image_ID, add_ID } = req.body;

  db.query(
    `UPDATE food_items SET food_name=?, food_price=?, food_size=?, food_weight=?, food_calorie=?, food_quantity=?, food_companyname=?, food_description=?, food_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE food_ID=?`,
    [food_name, food_price, food_size, food_weight, food_calorie, food_quantity, food_companyname, food_description, food_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update food error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Food Updated Successfully" });
    }
  );
});

router.delete("/delete-food/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM food_items WHERE food_ID=?", [req.params.id], (err) => {
    if (err) { logger.error("Delete food error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted" });
  });
});

module.exports = router;
