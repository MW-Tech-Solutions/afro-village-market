CREATE DATABASE IF NOT EXISTS afrovillage_market
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE afrovillage_market;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS carts;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS password_resets;
DROP TABLE IF EXISTS promo_banners;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS product_images;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS subcategories;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  phone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer') NOT NULL DEFAULT 'customer',
  address_line VARCHAR(255) NULL,
  city VARCHAR(100) NULL,
  state VARCHAR(100) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'Nigeria',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE admins (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'manager', 'shop_manager') NOT NULL DEFAULT 'manager',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT NULL,
  image_url VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE subcategories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(140) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_subcategories_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NOT NULL,
  subcategory_id BIGINT UNSIGNED NULL,
  name VARCHAR(190) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  sku VARCHAR(80) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  compare_at_price DECIMAL(12,2) NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  variations JSON NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FULLTEXT KEY ft_products_name_description (name, description),
  INDEX idx_products_category (category_id),
  INDEX idx_products_subcategory (subcategory_id),
  INDEX idx_products_price (price),
  INDEX idx_products_rating (rating),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id),
  CONSTRAINT fk_products_subcategory
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE product_images (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  alt_text VARCHAR(190) NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_images_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  status ENUM('Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_name VARCHAR(160) NOT NULL,
  shipping_phone VARCHAR(30) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  shipping_city VARCHAR(100) NOT NULL,
  shipping_state VARCHAR(100) NOT NULL,
  shipping_country VARCHAR(100) NOT NULL DEFAULT 'Nigeria',
  tracking_code VARCHAR(80) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status),
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  product_name VARCHAR(190) NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  variation JSON NULL,
  line_total DECIMAL(12,2) NOT NULL,
  shipment_status VARCHAR(80) NOT NULL DEFAULT 'Awaiting payment',
  current_location VARCHAR(160) NOT NULL DEFAULT 'Order placed',
  shipment_note VARCHAR(255) NULL,
  shipment_updated_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  provider VARCHAR(40) NOT NULL DEFAULT 'paystack',
  reference VARCHAR(120) NOT NULL UNIQUE,
  authorization_url VARCHAR(255) NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'NGN',
  status ENUM('Initialized', 'Success', 'Failed') NOT NULL DEFAULT 'Initialized',
  gateway_response VARCHAR(255) NULL,
  paid_at DATETIME NULL,
  raw_response JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_payments_order (order_id),
  INDEX idx_payments_reference (reference),
  CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_payments_user
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE password_resets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  email VARCHAR(180) NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_password_resets_email (email),
  INDEX idx_password_resets_token (token_hash),
  CONSTRAINT fk_password_resets_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE carts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  variation JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cart_user_product (user_id, product_id),
  CONSTRAINT fk_carts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_carts_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NULL,
  is_approved TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reviews_user_product (user_id, product_id),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_reviews_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE promo_banners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  subtitle VARCHAR(220) NULL,
  cta_label VARCHAR(80) NULL,
  cta_url VARCHAR(255) NULL,
  background_color VARCHAR(20) NOT NULL DEFAULT '#f57c00',
  text_color VARCHAR(20) NOT NULL DEFAULT '#ffffff',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  starts_at DATETIME NULL,
  ends_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_promo_active (is_active, sort_order),
  INDEX idx_promo_dates (starts_at, ends_at)
) ENGINE=InnoDB;

CREATE TABLE system_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL UNIQUE,
  setting_value TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO users (first_name, last_name, email, phone, password_hash, address_line, city, state)
VALUES
('Ada', 'Okafor', 'ada@example.com', '+2348012345678', '$2y$10$I87oyaAphYQaBzhd3/pCOuZ.hWB/ZYvzbw.TPPYKX15UiQCfWeyce', '12 Market Road', 'Ikeja', 'Lagos'),
('Tunde', 'Bello', 'tunde@example.com', '+2348098765432', '$2y$10$I87oyaAphYQaBzhd3/pCOuZ.hWB/ZYvzbw.TPPYKX15UiQCfWeyce', '8 Palm Avenue', 'Ibadan', 'Oyo');

INSERT INTO admins (name, email, password_hash, role)
VALUES ('AFRO Admin', 'admin@afrovillage.test', '$2y$10$I87oyaAphYQaBzhd3/pCOuZ.hWB/ZYvzbw.TPPYKX15UiQCfWeyce', 'super_admin');

INSERT INTO admins (name, email, password_hash, role)
VALUES ('Shop Manager', 'shopmanager@afrovillage.test', '$2y$10$F5pDIJFfWqfZRJDT1FpqNuRFjAXbZDkLlkf.aTBTX7IGPpMqhEw5W', 'shop_manager');

INSERT INTO categories (name, slug, description, image_url)
VALUES
('Fashion', 'fashion', 'Ankara, footwear, bags, jewelry, and modern African fashion.', '/images/afromarket.jpeg'),
('Foodstuff', 'foodstuff', 'Grains, spices, palm oil, snacks, and pantry essentials.', '/images/afromarket.jpeg'),
('Home & Living', 'home-living', 'Decor, kitchenware, textiles, and handcrafted home pieces.', '/images/afromarket.jpeg'),
('Beauty', 'beauty', 'Natural skincare, haircare, and beauty accessories.', '/images/afromarket.jpeg'),
('Electronics', 'electronics', 'Phones, accessories, appliances, and everyday gadgets.', '/images/afromarket.jpeg');

INSERT INTO subcategories (category_id, name, slug, description)
VALUES
(1, 'Ankara Wear', 'ankara-wear', 'Ready-to-wear and custom-inspired Ankara pieces.'),
(1, 'Footwear', 'footwear', 'Sandals, slippers, and leather shoes.'),
(2, 'Spices', 'spices', 'Ground spices and cooking blends.'),
(2, 'Grains', 'grains', 'Rice, beans, garri, and millet.'),
(3, 'Kitchenware', 'kitchenware', 'Cooking and serving essentials.'),
(4, 'Haircare', 'haircare', 'Oils, creams, and hair tools.'),
(5, 'Phone Accessories', 'phone-accessories', 'Chargers, cases, power banks, and cables.');

INSERT INTO products (category_id, subcategory_id, name, slug, sku, description, price, compare_at_price, stock, rating, variations, is_featured)
VALUES
(1, 1, 'Lagos Ankara Wrap Dress', 'lagos-ankara-wrap-dress', 'AFV-FAS-001', 'A lightweight Ankara wrap dress with breathable cotton finish and bold market-day pattern.', 18500.00, 24000.00, 25, 4.8, JSON_OBJECT('sizes', JSON_ARRAY('S','M','L','XL'), 'colors', JSON_ARRAY('Orange','Green')), 1),
(1, 2, 'Handmade Leather Sandals', 'handmade-leather-sandals', 'AFV-FAS-002', 'Durable leather sandals crafted for everyday city movement.', 12000.00, 15000.00, 40, 4.5, JSON_OBJECT('sizes', JSON_ARRAY('39','40','41','42','43'), 'colors', JSON_ARRAY('Brown','Black')), 1),
(2, 3, 'Suya Spice Blend 500g', 'suya-spice-blend-500g', 'AFV-FOO-001', 'A rich peanut and pepper spice blend for suya, grills, and marinades.', 4200.00, NULL, 100, 4.9, JSON_OBJECT('pack', JSON_ARRAY('500g')), 1),
(2, 4, 'Stone-Free Ofada Rice 5kg', 'stone-free-ofada-rice-5kg', 'AFV-FOO-002', 'Premium local Ofada rice, cleaned and packed for family meals.', 14500.00, 16500.00, 60, 4.7, JSON_OBJECT('pack', JSON_ARRAY('5kg')), 1),
(3, 5, 'Clay Serving Bowl Set', 'clay-serving-bowl-set', 'AFV-HOM-001', 'A set of rustic clay bowls for soups, stews, and table styling.', 9500.00, NULL, 32, 4.4, JSON_OBJECT('pieces', JSON_ARRAY('4')), 0),
(4, 6, 'Shea Butter Hair Cream', 'shea-butter-hair-cream', 'AFV-BEA-001', 'Moisturizing shea butter cream for natural hair and protective styles.', 5800.00, 7000.00, 85, 4.6, JSON_OBJECT('size', JSON_ARRAY('250ml')), 1),
(5, 7, 'Fast Charge Power Bank 20000mAh', 'fast-charge-power-bank-20000mah', 'AFV-ELE-001', 'High-capacity portable power bank with dual USB output.', 22000.00, 28000.00, 18, 4.3, JSON_OBJECT('colors', JSON_ARRAY('White','Black')), 0),
(3, 5, 'Woven Raffia Storage Basket', 'woven-raffia-storage-basket', 'AFV-HOM-002', 'Handwoven raffia basket for storage, decor, and market runs.', 7800.00, NULL, 45, 4.8, JSON_OBJECT('sizes', JSON_ARRAY('Medium','Large')), 1);

INSERT INTO product_images (product_id, image_url, alt_text, sort_order)
SELECT id, '/images/afromarket.jpeg', name, 0 FROM products;

INSERT INTO reviews (user_id, product_id, rating, comment)
VALUES
(1, 1, 5, 'The dress fits beautifully and the color is vibrant.'),
(2, 3, 5, 'Excellent suya blend. Strong aroma and perfect heat.'),
(1, 8, 5, 'Neatly woven and looks premium in my living room.');

INSERT INTO promo_banners (title, subtitle, cta_label, cta_url, background_color, text_color, sort_order)
VALUES
('Flash Sales Are Live', 'Up to 40% off selected village picks today only.', 'Shop Deals', '/category/all', '#f57c00', '#ffffff', 1);

INSERT INTO system_settings (setting_key, setting_value)
VALUES
('support_email', 'support@afrovillage.test'),
('support_phone', '+234 800 000 0000'),
('business_address', 'Lagos, Nigeria'),
('whatsapp_number', '+234 800 000 0000'),
('business_hours', 'Monday - Saturday, 9:00 AM - 6:00 PM');
