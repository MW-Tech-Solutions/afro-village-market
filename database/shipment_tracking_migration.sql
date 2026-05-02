ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS shipment_status VARCHAR(80) NOT NULL DEFAULT 'Awaiting payment' AFTER line_total,
  ADD COLUMN IF NOT EXISTS current_location VARCHAR(160) NOT NULL DEFAULT 'Order placed' AFTER shipment_status,
  ADD COLUMN IF NOT EXISTS shipment_note VARCHAR(255) NULL AFTER current_location,
  ADD COLUMN IF NOT EXISTS shipment_updated_at TIMESTAMP NULL AFTER shipment_note;

UPDATE order_items oi
JOIN orders o ON o.id = oi.order_id
SET
  oi.shipment_status = CASE o.status
    WHEN 'Paid' THEN 'Payment confirmed'
    WHEN 'Processing' THEN 'Processing'
    WHEN 'Shipped' THEN 'In transit'
    WHEN 'Delivered' THEN 'Delivered'
    WHEN 'Cancelled' THEN 'Cancelled'
    ELSE 'Awaiting payment'
  END,
  oi.current_location = CASE o.status
    WHEN 'Paid' THEN 'AFRO Village seller hub'
    WHEN 'Processing' THEN 'AFRO Village fulfilment centre'
    WHEN 'Shipped' THEN CONCAT('In transit to ', o.shipping_city, ', ', o.shipping_state)
    WHEN 'Delivered' THEN CONCAT('Delivered to ', o.shipping_city, ', ', o.shipping_state)
    WHEN 'Cancelled' THEN 'Shipment cancelled'
    ELSE 'Order placed'
  END,
  oi.shipment_note = CASE o.status
    WHEN 'Paid' THEN 'Payment received. Your item is being prepared.'
    WHEN 'Processing' THEN 'Seller is packing and handing over for delivery.'
    WHEN 'Shipped' THEN 'Courier has picked up this item.'
    WHEN 'Delivered' THEN 'Item has been delivered.'
    WHEN 'Cancelled' THEN 'This item will not be shipped.'
    ELSE 'Complete payment to begin delivery.'
  END,
  oi.shipment_updated_at = NOW();
