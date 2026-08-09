const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");

// ═══ PRICE COMPARISON — Get all shops selling same product name ═══
router.post("/api/prices/compare", (req, res) => {
  const { product_name } = req.body;
  if (!product_name) return res.status(400).json({ message: "Missing product_name" });

  const query = `
    SELECT p.product_ID AS item_id, p.product_name, p.product_price, 'product' AS type,
           s.shop_name, s.shop_ID, ad.latitude, ad.longitude, i.image_path,
           p.product_discount AS discount
    FROM product_items p
    JOIN shop s ON p.shop_ID = s.shop_ID
    JOIN address ad ON p.add_ID = ad.add_ID
    LEFT JOIN Images i ON p.image_ID = i.image_ID
    WHERE p.product_name LIKE ?
    ORDER BY p.product_price ASC
  `;
  db.query(query, [`%${product_name}%`], (err, results) => {
    if (err) { logger.error("Price compare error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
    // Mark best deal
    if (results.length > 0) {
      results[0].best_deal = true;
    }
    res.json(results);
  });
});

// ═══ PRICE HISTORY — Get price changes for a product ═══
router.get("/api/prices/history/:type/:id", (req, res) => {
  const { type, id } = req.params;
  db.query(
    "SELECT * FROM price_history WHERE product_type = ? AND product_id = ? ORDER BY changed_at DESC LIMIT 30",
    [type, id],
    (err, results) => {
      if (err) { logger.error("Price history error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json(results);
    }
  );
});

// ═══ TRACK USER ACTIVITY ═══
router.post("/api/activity/track", (req, res) => {
  const { user_id, action_type, product_type, product_id, search_query } = req.body;
  if (!user_id || !action_type) return res.status(400).json({ message: "Missing fields" });

  db.query(
    "INSERT INTO user_activity (user_id, action_type, product_type, product_id, search_query) VALUES (?, ?, ?, ?, ?)",
    [user_id, action_type, product_type || null, product_id || null, search_query || null],
    (err) => {
      if (err) { logger.error("Track activity error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json({ success: true });
    }
  );
});

// ═══ PERSONALIZED RECOMMENDATIONS ═══
router.get("/api/activity/recommendations/:userId", (req, res) => {
  const { userId } = req.params;
  // Get user's most searched/clicked categories
  const query = `
    SELECT product_type, COUNT(*) as cnt
    FROM user_activity
    WHERE user_id = ? AND product_type IS NOT NULL
    GROUP BY product_type
    ORDER BY cnt DESC
    LIMIT 3
  `;
  db.query(query, [userId], (err, prefs) => {
    if (err) { logger.error("Recommendations error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
    res.json({ preferred_categories: prefs });
  });
});

// ═══ NOTIFICATIONS ═══
router.get("/api/notifications/:userId", (req, res) => {
  db.query(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
    [req.params.userId],
    (err, results) => {
      if (err) { logger.error("Notifications error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json(results);
    }
  );
});

router.post("/api/notifications/read", (req, res) => {
  const { notification_id } = req.body;
  db.query("UPDATE notifications SET is_read = 1 WHERE id = ?", [notification_id], (err) => {
    if (err) { logger.error("Mark read error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
    res.json({ success: true });
  });
});

router.get("/api/notifications/unread-count/:userId", (req, res) => {
  db.query(
    "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0",
    [req.params.userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed" });
      res.json({ count: results[0].count });
    }
  );
});

// ═══ REVIEWS ═══
router.post("/api/reviews", (req, res) => {
  const { user_id, product_type, product_id, rating, review_text } = req.body;
  if (!user_id || !product_type || !product_id || !rating) return res.status(400).json({ message: "Missing fields" });

  db.query(
    "INSERT INTO reviews (user_id, product_type, product_id, rating, review_text) VALUES (?, ?, ?, ?, ?)",
    [user_id, product_type, product_id, rating, review_text || null],
    (err) => {
      if (err) { logger.error("Add review error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json({ success: true });
    }
  );
});

router.get("/api/reviews/:type/:id", (req, res) => {
  const { type, id } = req.params;
  db.query(
    `SELECT r.*, u.first_name FROM reviews r
     JOIN users u ON r.user_id = u.user_ID
     WHERE r.product_type = ? AND r.product_id = ?
     ORDER BY r.created_at DESC LIMIT 20`,
    [type, id],
    (err, results) => {
      if (err) { logger.error("Get reviews error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json(results);
    }
  );
});

router.get("/api/reviews/avg/:type/:id", (req, res) => {
  db.query(
    "SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE product_type = ? AND product_id = ?",
    [req.params.type, req.params.id],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed" });
      res.json(results[0]);
    }
  );
});

// ═══ EXPENSES ═══
router.post("/api/expenses", (req, res) => {
  const { user_id, items } = req.body;
  if (!user_id || !items || !items.length) return res.status(400).json({ message: "Missing data" });

  const values = items.map(i => [user_id, i.product_name, i.category || "General", i.price, i.quantity || 1, i.bill_date || new Date()]);
  db.query(
    "INSERT INTO user_expenses (user_id, product_name, category, price, quantity, bill_date) VALUES ?",
    [values],
    (err) => {
      if (err) { logger.error("Add expense error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      res.json({ success: true });
    }
  );
});

router.get("/api/expenses/:userId", (req, res) => {
  db.query(
    "SELECT * FROM user_expenses WHERE user_id = ? ORDER BY bill_date DESC LIMIT 100",
    [req.params.userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed" });
      res.json(results);
    }
  );
});

router.get("/api/expenses/summary/:userId", (req, res) => {
  db.query(
    `SELECT category, SUM(price * quantity) as total, COUNT(*) as items,
            DATE_FORMAT(bill_date, '%Y-%m') as month
     FROM user_expenses WHERE user_id = ?
     GROUP BY category, month ORDER BY month DESC`,
    [req.params.userId],
    (err, results) => {
      if (err) return res.status(500).json({ message: "Failed" });
      res.json(results);
    }
  );
});

// ═══ BEST DEALS — Products with highest discounts nearby ═══
router.get("/api/deals/best", (req, res) => {
  const query = `
    SELECT product_ID AS item_id, product_name, product_price, 'product' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           p.product_discount AS discount, p.product_quantity AS quantity, p.shop_ID
    FROM product_items p
    JOIN shop s ON p.shop_ID = s.shop_ID
    JOIN address ad ON p.add_ID = ad.add_ID
    LEFT JOIN Images i ON p.image_ID = i.image_ID
    WHERE p.product_discount > 0
    ORDER BY CAST(p.product_discount AS DECIMAL) DESC
    LIMIT 20
  `;
  db.query(query, (err, results) => {
    if (err) { logger.error("Best deals error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
    res.json(results);
  });
});

// ═══ GET USER ID — for old sessions that don't have user_id in localStorage ═══
router.post("/get-user-id", (req, res) => {
  const { first_name } = req.body;
  if (!first_name) return res.status(400).json({ message: "Missing first_name" });
  db.query(
    "SELECT user_ID FROM users WHERE first_name = ? LIMIT 1",
    [first_name],
    (err, results) => {
      if (err) { logger.error("Get user ID error", { error: err.message }); return res.status(500).json({ message: "Failed" }); }
      if (results.length === 0) return res.status(404).json({ message: "Not found" });
      res.json({ user_id: results[0].user_ID });
    }
  );
});

module.exports = router;
