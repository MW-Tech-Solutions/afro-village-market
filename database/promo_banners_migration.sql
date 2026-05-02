USE afrovillage_market;

CREATE TABLE IF NOT EXISTS promo_banners (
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

INSERT INTO promo_banners (title, subtitle, cta_label, cta_url, background_color, text_color, sort_order)
SELECT 'Flash Sales Are Live', 'Up to 40% off selected village picks today only.', 'Shop Deals', '/category/all', '#f57c00', '#ffffff', 1
WHERE NOT EXISTS (SELECT 1 FROM promo_banners);
