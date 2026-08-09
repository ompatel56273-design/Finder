-- ═══════════════════════════════════════════════════════
-- FINDER AI — PLATFORM UPGRADE SCHEMA
-- Run this in phpMyAdmin on om_db123
-- ═══════════════════════════════════════════════════════

-- 1. PRICE INTELLIGENCE
CREATE TABLE IF NOT EXISTS price_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_type VARCHAR(50) NOT NULL,
  product_id INT NOT NULL,
  shop_id INT,
  old_price DECIMAL(10,2),
  new_price DECIMAL(10,2),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (product_type, product_id),
  INDEX idx_shop (shop_id)
);

-- 2. USER ACTIVITY (Personalization)
CREATE TABLE IF NOT EXISTS user_activity (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  action_type ENUM('search','click','scan','view') NOT NULL,
  product_type VARCHAR(50),
  product_id INT,
  search_query VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_action (action_type)
);

-- 3. NOTIFICATIONS (Smart Alerts)
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  type ENUM('price_drop','stock','new_shop','general') DEFAULT 'general',
  is_read TINYINT(1) DEFAULT 0,
  product_type VARCHAR(50),
  product_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read)
);

-- 4. USER EXPENSES (Bill Scanner)
CREATE TABLE IF NOT EXISTS user_expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_name VARCHAR(255),
  category VARCHAR(100),
  price DECIMAL(10,2),
  quantity INT DEFAULT 1,
  bill_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_date (bill_date)
);

-- 5. REVIEWS (Community)
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_type VARCHAR(50) NOT NULL,
  product_id INT NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_product (product_type, product_id),
  INDEX idx_user (user_id)
);
