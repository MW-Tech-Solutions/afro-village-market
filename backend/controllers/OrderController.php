<?php

class OrderController
{
    public function create(): void
    {
        $auth = Auth::user();
        $order = (new Order())->create((int) $auth['sub'], Request::json());
        Response::success(['order' => $order], 201);
    }

    public function mine(): void
    {
        $auth = Auth::user();
        Response::success(['orders' => (new Order())->mine((int) $auth['sub'])]);
    }

    public function show(int $id): void
    {
        $auth = Auth::user();
        $order = (new Order())->find($id, (int) $auth['sub']);
        if (!$order) {
            Response::error('Order not found.', 404);
        }
        Response::success(['order' => $order]);
    }

    public function adminIndex(): void
    {
        Auth::user(true, 'admin');
        Response::success(['orders' => (new Order())->all(Request::query('status'))]);
    }

    public function shipments(): void
    {
        Auth::admin(['super_admin', 'shop_manager']);
        Response::success(['orders' => (new Order())->shipments()]);
    }

    public function updateStatus(int $id): void
    {
        Auth::admin(['super_admin']);
        $status = Request::json()['status'] ?? '';
        if (!in_array($status, ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], true)) {
            Response::error('Invalid order status.', 422);
        }
        (new Order())->updateStatus($id, $status);
        Response::success(['message' => 'Order status updated.']);
    }

    public function updateShipmentBulk(int $id): void
    {
        Auth::admin(['super_admin', 'shop_manager']);
        (new Order())->updateShipmentBulk($id, Request::json());
        Response::success(['message' => 'Shipment updated.']);
    }

    public function updateShipmentItem(int $id): void
    {
        Auth::admin(['super_admin', 'shop_manager']);
        (new Order())->updateShipmentItem($id, Request::json());
        Response::success(['message' => 'Shipment item updated.']);
    }

    public function stats(): void
    {
        Auth::admin(['super_admin']);
        Response::success(['stats' => (new Order())->stats()]);
    }
}
