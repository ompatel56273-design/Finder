const express = require("express");
const router = express.Router();
const FormData = require("form-data");
const axiosLib = require("axios");
const logger = require("../utils/logger");
const config = require("../config");
const { scanUpload } = require("../middleware/upload");

// AI Service Proxy — forwards image to Python AI on configured port
router.post("/scan-image", scanUpload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const formData = new FormData();
    formData.append("image", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const aiRes = await axiosLib.post(`${config.aiServiceUrl}/scan-image`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: 10 * 1024 * 1024,
      timeout: 30000,
    });

    res.json(aiRes.data);
  } catch (err) {
    logger.error("AI service error", { error: err.message });
    res.status(500).json({ message: "AI service unavailable", products: [] });
  }
});

module.exports = router;
