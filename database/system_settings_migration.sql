USE afrovillage_market;

CREATE TABLE IF NOT EXISTS system_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL UNIQUE,
  setting_value TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO system_settings (setting_key, setting_value)
SELECT 'support_email', 'support@afrovillage.test'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'support_email');

INSERT INTO system_settings (setting_key, setting_value)
SELECT 'support_phone', '+234 800 000 0000'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'support_phone');

INSERT INTO system_settings (setting_key, setting_value)
SELECT 'business_address', 'Lagos, Nigeria'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'business_address');

INSERT INTO system_settings (setting_key, setting_value)
SELECT 'whatsapp_number', '+234 800 000 0000'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'whatsapp_number');

INSERT INTO system_settings (setting_key, setting_value)
SELECT 'business_hours', 'Monday - Saturday, 9:00 AM - 6:00 PM'
WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE setting_key = 'business_hours');
