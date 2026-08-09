const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");
const { validate } = require("../middleware/validate");

router.get("/get-address", (req, res) => {
  db.query("SELECT * FROM address", (err, results) => {
    if (err) { logger.error("Get address error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(results);
  });
});

router.post("/add-address", verifyToken, verifyAdmin, validate("addAddress"), (req, res) => {
  const { add_ID, add_name, latitude, longitude } = req.body;
  db.query(
    "INSERT INTO address (add_ID, add_name, latitude, longitude) VALUES (?, ?, ?, ?)",
    [add_ID, add_name, latitude, longitude],
    (err) => {
      if (err) { logger.error("Add address error", { error: err.message }); return res.status(500).json({ message: "Insert Failed" }); }
      res.json({ message: "Address Added Successfully" });
    }
  );
});

router.put("/update-address/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { add_name, latitude, longitude } = req.body;
  db.query(
    "UPDATE address SET add_name=?, latitude=?, longitude=? WHERE add_ID=?",
    [add_name, latitude, longitude, id],
    (err) => {
      if (err) { logger.error("Update address error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
      res.json({ message: "Address Updated Successfully" });
    }
  );
});

router.delete("/delete-address/:id", verifyToken, verifyAdmin, (req, res) => {
  db.query("DELETE FROM address WHERE add_ID = ?", [req.params.id], (err) => {
    if (err) { logger.error("Delete address error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
    res.json({ message: "Address Deleted Successfully" });
  });
});

module.exports = router;
