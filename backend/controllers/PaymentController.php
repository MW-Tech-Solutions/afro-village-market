<?php

class PaymentController
{
    public function initialize(): void
    {
        $auth = Auth::user();
        $data = Request::json();
        if (empty($data['order_id'])) {
            Response::error('order_id is required.', 422);
        }
        $payment = (new Payment())->initialize((int) $auth['sub'], (int) $data['order_id'], $auth['email']);
        Response::success(['payment' => $payment]);
    }

    public function verify(): void
    {
        $reference = Request::query('reference') ?: (Request::json()['reference'] ?? null);
        if (!$reference) {
            Response::error('Payment reference is required.', 422);
        }
        Response::success(['payment' => (new Payment())->verify($reference)]);
    }

    public function adminIndex(): void
    {
        Auth::user(true, 'admin');
        Response::success(['payments' => (new Payment())->all()]);
    }
}
