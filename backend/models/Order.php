<?php

class Order extends BaseModel
{
    public function create(int $userId, array $payload): array
    {
        $items = $payload['items'] ?? [];
        if (!$items) {
            Response::error('Cart is empty.', 422);
        }

        $this->db->beginTransaction();
        try {
            $subtotal = 0;
            $preparedItems = [];
            $productStmt = $this->db->prepare('SELECT id, name, price, stock FROM products WHERE id = :id AND is_active = 1 FOR UPDATE');
            foreach ($items as $item) {
                $productStmt->execute([':id' => (int) $item['product_id']]);
                $product = $productStmt->fetch();
                $quantity = max(1, (int) ($item['quantity'] ?? 1));
                if (!$product || (int) $product['stock'] < $quantity) {
                    throw new RuntimeException('A product is unavailable or out of stock.');
                }
                $lineTotal = (float) $product['price'] * $quantity;
                $subtotal += $lineTotal;
                $preparedItems[] = [$product, $quantity, $item['variation'] ?? null, $lineTotal];
            }

            $shippingFee = $this->shippingFee($payload['shipping_state'] ?? '');
            $total = $subtotal + $shippingFee;
            $orderNumber = 'AFV-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));

            $stmt = $this->db->prepare(
                'INSERT INTO orders (user_id, order_number, subtotal, shipping_fee, total, shipping_name, shipping_phone, shipping_address, shipping_city, shipping_state, shipping_country)
                 VALUES (:user_id, :order_number, :subtotal, :shipping_fee, :total, :shipping_name, :shipping_phone, :shipping_address, :shipping_city, :shipping_state, :shipping_country)'
            );
            $stmt->execute([
                ':user_id' => $userId,
                ':order_number' => $orderNumber,
                ':subtotal' => $subtotal,
                ':shipping_fee' => $shippingFee,
                ':total' => $total,
                ':shipping_name' => $payload['shipping_name'],
                ':shipping_phone' => $payload['shipping_phone'],
                ':shipping_address' => $payload['shipping_address'],
                ':shipping_city' => $payload['shipping_city'],
                ':shipping_state' => $payload['shipping_state'],
                ':shipping_country' => $payload['shipping_country'] ?? 'Nigeria',
            ]);
            $orderId = (int) $this->db->lastInsertId();

            foreach ($preparedItems as [$product, $quantity, $variation, $lineTotal]) {
                $itemStmt = $this->db->prepare(
                    'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, variation, line_total, shipment_status, current_location, shipment_note, shipment_updated_at)
                     VALUES (:order_id, :product_id, :product_name, :unit_price, :quantity, :variation, :line_total, :shipment_status, :current_location, :shipment_note, NOW())'
                );
                $itemStmt->execute([
                    ':order_id' => $orderId,
                    ':product_id' => $product['id'],
                    ':product_name' => $product['name'],
                    ':unit_price' => $product['price'],
                    ':quantity' => $quantity,
                    ':variation' => $variation ? json_encode($variation) : null,
                    ':line_total' => $lineTotal,
                    ':shipment_status' => 'Awaiting payment',
                    ':current_location' => 'Order placed',
                    ':shipment_note' => 'Complete payment to begin delivery.',
                ]);
                $stockStmt = $this->db->prepare('UPDATE products SET stock = stock - :quantity WHERE id = :id');
                $stockStmt->execute([':quantity' => $quantity, ':id' => $product['id']]);
            }

            $this->db->commit();
            return $this->find($orderId, $userId);
        } catch (Throwable $e) {
            $this->db->rollBack();
            Response::error($e->getMessage(), 422);
        }
    }

    public function find(int $id, ?int $userId = null): ?array
    {
        $sql = 'SELECT * FROM orders WHERE id = :id';
        $params = [':id' => $id];
        if ($userId) {
            $sql .= ' AND user_id = :user_id';
            $params[':user_id'] = $userId;
        }
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $order = $stmt->fetch();
        if (!$order) {
            return null;
        }
        $items = $this->db->prepare('SELECT * FROM order_items WHERE order_id = :order_id');
        $items->execute([':order_id' => $order['id']]);
        $order['items'] = $items->fetchAll();
        return $order;
    }

    public function mine(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT * FROM orders WHERE user_id = :user_id ORDER BY created_at DESC');
        $stmt->execute([':user_id' => $userId]);
        return $stmt->fetchAll();
    }

    public function all(?string $status = null): array
    {
        if ($status) {
            $stmt = $this->db->prepare('SELECT * FROM orders WHERE status = :status ORDER BY created_at DESC');
            $stmt->execute([':status' => $status]);
            return $stmt->fetchAll();
        }
        return $this->db->query('SELECT * FROM orders ORDER BY created_at DESC')->fetchAll();
    }

    public function shipments(): array
    {
        $orders = $this->db->query(
            "SELECT *
             FROM orders
             WHERE status IN ('Paid','Processing','Shipped','Delivered')
             ORDER BY updated_at DESC, created_at DESC"
        )->fetchAll();

        if (!$orders) {
            return [];
        }

        $ids = array_column($orders, 'id');
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $this->db->prepare(
            "SELECT oi.*, p.slug, COALESCE(pi.image_url, '/images/afromarket.jpeg') AS image_url
             FROM order_items oi
             JOIN products p ON p.id = oi.product_id
             LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.sort_order = 0
             WHERE oi.order_id IN ($placeholders)
             ORDER BY oi.created_at ASC, oi.id ASC"
        );
        $stmt->execute($ids);
        $items = $stmt->fetchAll();

        foreach ($orders as &$order) {
            $order['items'] = array_values(array_filter($items, fn($item) => (int) $item['order_id'] === (int) $order['id']));
        }

        return $orders;
    }

    public function updateStatus(int $id, string $status): void
    {
        $tracking = in_array($status, ['Shipped', 'Delivered'], true) ? 'TRK-' . strtoupper(bin2hex(random_bytes(4))) : null;
        $stmt = $this->db->prepare('UPDATE orders SET status = :status, tracking_code = COALESCE(:tracking, tracking_code) WHERE id = :id');
        $stmt->execute([':status' => $status, ':tracking' => $tracking, ':id' => $id]);
        $this->updateItemShipments($id, $status);
    }

    public function updateShipmentBulk(int $orderId, array $data): void
    {
        $order = $this->find($orderId);
        if (!$order) {
            Response::error('Order not found.', 404);
        }

        $shipment = $this->shipmentPayload($data, $order);
        $stmt = $this->db->prepare(
            'UPDATE order_items
             SET shipment_status = :shipment_status,
                 current_location = :current_location,
                 shipment_note = :shipment_note,
                 shipment_updated_at = NOW()
             WHERE order_id = :order_id'
        );
        $stmt->execute([
            ':shipment_status' => $shipment['status'],
            ':current_location' => $shipment['location'],
            ':shipment_note' => $shipment['note'],
            ':order_id' => $orderId,
        ]);

        if (!empty($data['order_status'])) {
            $tracking = in_array($data['order_status'], ['Shipped', 'Delivered'], true) ? 'TRK-' . strtoupper(bin2hex(random_bytes(4))) : null;
            $orderStmt = $this->db->prepare('UPDATE orders SET status = :status, tracking_code = COALESCE(:tracking, tracking_code) WHERE id = :id');
            $orderStmt->execute([':status' => $data['order_status'], ':tracking' => $tracking, ':id' => $orderId]);
        }
    }

    public function updateShipmentItem(int $itemId, array $data): void
    {
        $stmt = $this->db->prepare(
            'SELECT oi.*, o.shipping_city, o.shipping_state
             FROM order_items oi
             JOIN orders o ON o.id = oi.order_id
             WHERE oi.id = :id LIMIT 1'
        );
        $stmt->execute([':id' => $itemId]);
        $item = $stmt->fetch();
        if (!$item) {
            Response::error('Order item not found.', 404);
        }

        $shipment = $this->shipmentPayload($data, $item);
        $update = $this->db->prepare(
            'UPDATE order_items
             SET shipment_status = :shipment_status,
                 current_location = :current_location,
                 shipment_note = :shipment_note,
                 shipment_updated_at = NOW()
             WHERE id = :id'
        );
        $update->execute([
            ':shipment_status' => $shipment['status'],
            ':current_location' => $shipment['location'],
            ':shipment_note' => $shipment['note'],
            ':id' => $itemId,
        ]);
    }

    public function markPaid(int $id): void
    {
        $stmt = $this->db->prepare("UPDATE orders SET status = 'Paid' WHERE id = :id");
        $stmt->execute([':id' => $id]);
        $this->updateItemShipments($id, 'Paid');
    }

    public function stats(): array
    {
        return [
            'total_sales' => (float) $this->db->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status IN ('Paid','Processing','Shipped','Delivered')")->fetchColumn(),
            'orders' => (int) $this->db->query('SELECT COUNT(*) FROM orders')->fetchColumn(),
            'users' => (int) $this->db->query('SELECT COUNT(*) FROM users')->fetchColumn(),
            'payments' => (int) $this->db->query('SELECT COUNT(*) FROM payments')->fetchColumn(),
            'products' => (int) $this->db->query('SELECT COUNT(*) FROM products WHERE is_active = 1')->fetchColumn(),
            'categories' => (int) $this->db->query('SELECT COUNT(*) FROM categories WHERE is_active = 1')->fetchColumn(),
            'subcategories' => (int) $this->db->query('SELECT COUNT(*) FROM subcategories WHERE is_active = 1')->fetchColumn(),
        ];
    }

    private function shippingFee(string $state): float
    {
        $state = strtolower(trim($state));
        return match ($state) {
            'lagos' => 1800.00,
            'oyo', 'ogun', 'osun' => 2500.00,
            default => 3500.00,
        };
    }

    private function updateItemShipments(int $orderId, string $status): void
    {
        $order = $this->find($orderId);
        if (!$order) {
            return;
        }

        $shipment = $this->shipmentState($status, $order);
        $stmt = $this->db->prepare(
            'UPDATE order_items
             SET shipment_status = :shipment_status,
                 current_location = :current_location,
                 shipment_note = :shipment_note,
                 shipment_updated_at = NOW()
             WHERE order_id = :order_id'
        );
        $stmt->execute([
            ':shipment_status' => $shipment['status'],
            ':current_location' => $shipment['location'],
            ':shipment_note' => $shipment['note'],
            ':order_id' => $orderId,
        ]);
    }

    private function shipmentState(string $status, array $order): array
    {
        $destination = trim(($order['shipping_city'] ?? '') . ', ' . ($order['shipping_state'] ?? ''), ' ,');

        return match ($status) {
            'Paid' => [
                'status' => 'Payment confirmed',
                'location' => 'AFRO Village seller hub',
                'note' => 'Payment received. Your item is being prepared.',
            ],
            'Processing' => [
                'status' => 'Processing',
                'location' => 'AFRO Village fulfilment centre',
                'note' => 'Seller is packing and handing over for delivery.',
            ],
            'Shipped' => [
                'status' => 'In transit',
                'location' => $destination ? "In transit to $destination" : 'In transit',
                'note' => 'Courier has picked up this item.',
            ],
            'Delivered' => [
                'status' => 'Delivered',
                'location' => $destination ? "Delivered to $destination" : 'Delivered to customer',
                'note' => 'Item has been delivered.',
            ],
            'Cancelled' => [
                'status' => 'Cancelled',
                'location' => 'Shipment cancelled',
                'note' => 'This item will not be shipped.',
            ],
            default => [
                'status' => 'Awaiting payment',
                'location' => 'Order placed',
                'note' => 'Complete payment to begin delivery.',
            ],
        };
    }

    private function shipmentPayload(array $data, array $destination): array
    {
        $status = trim((string) ($data['shipment_status'] ?? ''));
        if ($status === '') {
            Response::error('shipment_status is required.', 422);
        }

        $location = trim((string) ($data['current_location'] ?? ''));
        if ($location === '') {
            $location = $this->shipmentState((string) ($data['order_status'] ?? $status), $destination)['location'];
        }

        $note = trim((string) ($data['shipment_note'] ?? ''));

        return [
            'status' => $status,
            'location' => $location,
            'note' => $note !== '' ? $note : null,
        ];
    }
}
