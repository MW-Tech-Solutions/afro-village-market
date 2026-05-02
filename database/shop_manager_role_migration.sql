ALTER TABLE admins
  MODIFY role ENUM('super_admin', 'manager', 'shop_manager') NOT NULL DEFAULT 'manager';

INSERT INTO admins (name, email, password_hash, role)
SELECT 'Shop Manager', 'shopmanager@afrovillage.test', '$2y$10$F5pDIJFfWqfZRJDT1FpqNuRFjAXbZDkLlkf.aTBTX7IGPpMqhEw5W', 'shop_manager'
WHERE NOT EXISTS (SELECT 1 FROM admins WHERE email = 'shopmanager@afrovillage.test');
