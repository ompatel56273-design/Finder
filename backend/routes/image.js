const express = require("express");
const router = express.Router();
const db = require("../db");
const fs = require("fs");
const path = require("path");
const logger = require("../utils/logger");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");
const { imageUpload } = require("../middleware/upload");

// UPLOAD IMAGE
router.post("/admin/upload-image", verifyToken, verifyAdmin, imageUpload.single("image"), (req, res) => {
  const { image_ID, image_name } = req.body;

  if (!image_ID || !image_name || !req.file) {
    return res.status(400).json({ message: "All fields required" });
  }

  // Duplicate check
  db.query("SELECT image_ID FROM Images WHERE image_ID=?", [image_ID], (err, result) => {
    if (err) { logger.error("Image upload check error", { error: err.message }); return res.status(500).json({ message: "DB Error" }); }

    if (result.length > 0) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ message: "Image ID already exists" });
    }

    const image_path = `Images/${req.file.filename}`;
    db.query(
      "INSERT INTO Images (image_ID, image_name, image_path) VALUES (?, ?, ?)",
      [image_ID, image_name, image_path],
      (err) => {
        if (err) { logger.error("Image insert error", { error: err.message }); return res.status(500).json({ message: "Upload Failed" }); }
        res.json({ message: "Image Uploaded Successfully" });
      }
    );
  });
});

// GET ALL IMAGES
router.get("/admin/images", verifyToken, verifyAdmin, (req, res) => {
  db.query("SELECT * FROM Images", (err, result) => {
    if (err) { logger.error("Get images error", { error: err.message }); return res.status(500).json({ message: "Fetch Failed" }); }
    res.json(result);
  });
});

// UPDATE IMAGE
router.put("/admin/update-image/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;
  const { image_name } = req.body;

  db.query("SELECT image_path FROM Images WHERE image_ID=?", [id], (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ message: "Image not found" });

    const oldPath = result[0].image_path;
    const ext = path.extname(oldPath);
    const safeName = image_name.replace(/[^a-zA-Z0-9_-]/g, "-");
    const newFileName = `${id}-${safeName}${ext}`;
    const newPath = `Images/${newFileName}`;

    fs.rename(oldPath, newPath, (err) => {
      if (err) {
        logger.error("Image rename error", { error: err.message });
        return res.status(500).json({ message: "File rename failed" });
      }

      db.query("UPDATE Images SET image_name=?, image_path=? WHERE image_ID=?", [image_name, newPath, id], (err) => {
        if (err) { logger.error("Image update error", { error: err.message }); return res.status(500).json({ message: "Update Failed" }); }
        res.json({ message: "Image Updated Successfully" });
      });
    });
  });
});

// DELETE IMAGE
router.delete("/admin/delete-image/:id", verifyToken, verifyAdmin, (req, res) => {
  const id = req.params.id;

  db.query("SELECT image_path FROM Images WHERE image_ID=?", [id], (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ message: "Not found" });

    fs.unlink(result[0].image_path, () => {});

    db.query("DELETE FROM Images WHERE image_ID=?", [id], (err) => {
      if (err) { logger.error("Image delete error", { error: err.message }); return res.status(500).json({ message: "Delete Failed" }); }
      res.json({ message: "Image Deleted Successfully" });
    });
  });
});

module.exports = router;
