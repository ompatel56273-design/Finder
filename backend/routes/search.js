const express = require("express");
const router = express.Router();
const db = require("../db");
const logger = require("../utils/logger");

// Helper to create a search handler for any item type
function makeSearchHandler(tableName, idCol, nameCol, priceCol, joinAlias) {
  return (req, res) => {
    const { keyword } = req.body;
    if (!keyword) return res.status(400).json({ message: "Missing keyword" });

    const query = `
      SELECT ${joinAlias}.${idCol}, ${joinAlias}.${nameCol}, ${joinAlias}.${priceCol},
             ${joinAlias}.shop_ID, ${joinAlias}.image_ID,
             s.shop_name, ad.latitude, ad.longitude, i.image_path
      FROM ${tableName} ${joinAlias}
      JOIN shop s ON ${joinAlias}.shop_ID = s.shop_ID
      JOIN address ad ON ${joinAlias}.add_ID = ad.add_ID
      LEFT JOIN Images i ON ${joinAlias}.image_ID = i.image_ID
      WHERE ${joinAlias}.${nameCol} LIKE ?
    `;

    db.query(query, [`%${keyword}%`], (err, results) => {
      if (err) {
        logger.error(`Search ${tableName} error`, { error: err.message });
        return res.status(500).json({ message: "Search failed" });
      }
      res.json(results);
    });
  };
}

router.post("/search-product", makeSearchHandler("product_items", "product_ID", "product_name", "product_price", "p"));
router.post("/search-food", makeSearchHandler("food_items", "food_ID", "food_name", "food_price", "f"));
router.post("/search-architecture", makeSearchHandler("architecture_items", "architecture_ID", "architecture_name", "architecture_price", "a"));
router.post("/search-electric", makeSearchHandler("electric_items", "ele_ID", "ele_name", "ele_price", "e"));
router.post("/search-agriculture", makeSearchHandler("agriculture_items", "agriculture_ID", "agriculture_name", "agriculture_price", "a"));
router.post("/search-medical", makeSearchHandler("medical_items", "med_ID", "med_name", "med_price", "m"));
router.post("/search-tools", makeSearchHandler("tools_items", "tool_ID", "tool_name", "tool_price", "t"));

// ===== GET ALL PRODUCTS (PUBLIC — unified view) =====
router.get("/get-all-products", (req, res) => {
  const query = `
    SELECT product_ID AS item_id, product_name, product_price, 'product' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           p.product_description AS description, p.product_companyname AS company_name,
           p.product_discount AS discount, p.product_quantity AS quantity, p.shop_ID
    FROM product_items p
    JOIN shop s ON p.shop_ID = s.shop_ID
    JOIN address ad ON p.add_ID = ad.add_ID
    LEFT JOIN Images i ON p.image_ID = i.image_ID

    UNION ALL

    SELECT food_ID AS item_id, food_name AS product_name, food_price AS product_price, 'food' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           f.food_description AS description, f.food_companyname AS company_name,
           f.food_discount AS discount, f.food_quantity AS quantity, f.shop_ID
    FROM food_items f
    JOIN shop s ON f.shop_ID = s.shop_ID
    JOIN address ad ON f.add_ID = ad.add_ID
    LEFT JOIN Images i ON f.image_ID = i.image_ID

    UNION ALL

    SELECT architecture_ID AS item_id, architecture_name AS product_name, architecture_price AS product_price, 'architecture' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           a.architecture_description AS description, a.architecture_companyname AS company_name,
           a.architecture_discount AS discount, a.architecture_quantity AS quantity, a.shop_ID
    FROM architecture_items a
    JOIN shop s ON a.shop_ID = s.shop_ID
    JOIN address ad ON a.add_ID = ad.add_ID
    LEFT JOIN Images i ON a.image_ID = i.image_ID

    UNION ALL

    SELECT tool_ID AS item_id, tool_name AS product_name, tool_price AS product_price, 'tools' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           t.tool_description AS description, t.tool_companyname AS company_name,
           t.tool_discount AS discount, t.tool_quantity AS quantity, t.shop_ID
    FROM tools_items t
    JOIN shop s ON t.shop_ID = s.shop_ID
    JOIN address ad ON t.add_ID = ad.add_ID
    LEFT JOIN Images i ON t.image_ID = i.image_ID

    UNION ALL

    SELECT ele_ID AS item_id, ele_name AS product_name, ele_price AS product_price, 'electric' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           e.ele_description AS description, e.ele_companyname AS company_name,
           e.ele_discount AS discount, e.ele_quantity AS quantity, e.shop_ID
    FROM electric_items e
    JOIN shop s ON e.shop_ID = s.shop_ID
    JOIN address ad ON e.add_ID = ad.add_ID
    LEFT JOIN Images i ON e.image_ID = i.image_ID

    UNION ALL

    SELECT agriculture_ID AS item_id, agriculture_name AS product_name, agriculture_price AS product_price, 'agriculture' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           ag.agriculture_description AS description, ag.agriculture_companyname AS company_name,
           ag.agriculture_discount AS discount, ag.agriculture_quantity AS quantity, ag.shop_ID
    FROM agriculture_items ag
    JOIN shop s ON ag.shop_ID = s.shop_ID
    JOIN address ad ON ag.add_ID = ad.add_ID
    LEFT JOIN Images i ON ag.image_ID = i.image_ID

    UNION ALL

    SELECT med_ID AS item_id, med_name AS product_name, med_price AS product_price, 'medical' AS type,
           s.shop_name, ad.latitude, ad.longitude, i.image_path,
           m.med_description AS description, m.med_companyname AS company_name,
           m.med_discount AS discount, m.med_quantity AS quantity, m.shop_ID
    FROM medical_items m
    JOIN shop s ON m.shop_ID = s.shop_ID
    JOIN address ad ON m.add_ID = ad.add_ID
    LEFT JOIN Images i ON m.image_ID = i.image_ID
  `;

  db.query(query, (err, results) => {
    if (err) {
      logger.error("Get all products error", { error: err.message });
      return res.status(500).json({ message: "Query failed" });
    }
    res.json(results);
  });
});

module.exports = router;
