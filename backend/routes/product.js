const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

router.get("/get-products", verifyToken, verifyAdmin, (req, res) => {
  db.query(`SELECT p.*, i.image_name, i.image_path FROM product_items p LEFT JOIN Images i ON p.image_ID = i.image_ID`, (err, result) => {
    if (err) { logger.error("Get products error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

router.post("/add-product", verifyToken, verifyAdmin, (req, res) => {
  const { product_ID, product_name, product_price, product_size, product_weight, product_color, product_quantity, product_companyname, product_description, product_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `INSERT INTO product_items (product_ID, product_name, product_price, product_size, product_weight, product_color, product_quantity, product_companyname, product_description, product_discount, shop_ID, image_ID, add_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [product_ID, product_name, product_price, product_size, product_weight, product_color, product_quantity, product_companyname, product_description, product_discount, shop_ID, image_ID, add_ID],
    (err) => {
      if (err) { logger.error("Add product error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Product Added Successfully" });
    }
  );
});

router.put("/update-product/:id", verifyToken, verifyAdmin, (req, res) => {
  const { id } = req.params;
  const { product_name, product_price, product_size, product_weight, product_color, product_quantity, product_companyname, product_description, product_discount, shop_ID, image_ID, add_ID } = req.body;
  db.query(
    `UPDATE product_items SET product_name=?, product_price=?, product_size=?, product_weight=?, product_color=?, product_quantity=?, product_companyname=?, product_description=?, product_discount=?, shop_ID=?, image_ID=?, add_ID=? WHERE product_ID=?`,
    [product_name, product_price, product_size, product_weight, product_color, product_quantity, product_companyname, product_description, product_discount, shop_ID, image_ID, add_ID, id],
    (err) => {
      if (err) { logger.error("Update product error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Product Updated Successfully" });
    }
  );
});

router.delete("/delete-product/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM product_items WHERE product_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete product error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Deleted Successfully" });
  });
});

module.exports = router;
