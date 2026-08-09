const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config");
const db = require("../db");
const logger = require("../utils/logger");
const { validate } = require("../middleware/validate");
const { authLimiter } = require("../middleware/rateLimiter");

// ===== SIGNUP =====
router.post("/signup", authLimiter, validate("signup"), async (req, res, next) => {
  const { first_name, last_name, dob, age, email, password } = req.body;

  try {
    // Check if email already exists
    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (err, existing) => {
        if (err) {
          logger.error("Signup DB check error", { error: err.message });
          return res.status(500).json({ message: "DB Error" });
        }

        if (existing.length > 0) {
          return res.status(400).json({ message: "Email already registered" });
        }

        try {
          // Hash the password with bcrypt (password arrives pre-hashed with SHA-256 from client)
          const hashedPassword = await bcrypt.hash(password, 10);

          // Check if admin exists
          db.query(
            "SELECT * FROM users WHERE role = 'admin'",
            (err, result) => {
              if (err) {
                logger.error("Signup admin check error", { error: err.message });
                return res.status(500).json({ message: "DB Error" });
              }

              let role = "user";
              if (result.length === 0) role = "admin";

              db.query(
                "INSERT INTO users (first_name, last_name, dob, age, email, password, role) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [first_name, last_name || null, dob, age, email, hashedPassword, role],
                (err) => {
                  if (err) {
                    logger.error("Signup insert error", { error: err.message });
                    return res.status(500).json({ message: "Signup Failed" });
                  }

                  // Generate token immediately so user is logged in after signup
                  const token = jwt.sign(
                    { email, first_name, role },
                    config.jwt.secret,
                    { expiresIn: config.jwt.expiresIn }
                  );

                  res.json({
                    message: "Signup Success",
                    token,
                    role,
                    first_name,
                  });
                }
              );
            }
          );
        } catch (hashErr) {
          next(hashErr);
        }
      }
    );
  } catch (err) {
    next(err);
  }
});

// ===== LOGIN =====
router.post("/login", authLimiter, validate("login"), (req, res, next) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        logger.error("Login DB error", { error: err.message });
        return res.status(500).json({ message: "DB Error" });
      }
      if (result.length === 0)
        return res.status(400).json({ message: "User not found" });

      try {
        const valid = await bcrypt.compare(password, result[0].password);
        if (!valid)
          return res.status(400).json({ message: "Invalid password" });

        const token = jwt.sign(
          { email: result[0].email, first_name: result[0].first_name, role: result[0].role },
          config.jwt.secret,
          { expiresIn: config.jwt.expiresIn }
        );

        res.json({
          token,
          role: result[0].role,
          first_name: result[0].first_name,
          user_id: result[0].user_ID,
        });
      } catch (err) {
        next(err);
      }
    }
  );
});

module.exports = router;
