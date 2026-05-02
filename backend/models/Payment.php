<?php

class Payment extends BaseModel
{
    public function initialize(int $userId, int $orderId, string $email): array
    {
        $config = require __DIR__ . '/../config/config.php';
        $orderModel = new Order();
        $order = $orderModel->find($orderId, $userId);
        if (!$order) {
            Response::error('Order not found.', 404);
        }

        $reference = 'AFVPAY-' . strtoupper(bin2hex(random_bytes(8)));
        $payload = [
            'email' => $email,
            'amount' => (int) round(((float) $order['total']) * 100),
            'reference' => $reference,
            'callback_url' => $config['frontend_url'] . '/payment/callback',
            'metadata' => ['order_id' => $orderId, 'order_number' => $order['order_number']],
        ];

        $response = $this->paystack('https://api.paystack.co/transaction/initialize', 'POST', $payload);
        if (!($response['status'] ?? false)) {
            Response::error($response['message'] ?? 'Payment initialization failed.', 502);
        }

        $stmt = $this->db->prepare(
            'INSERT INTO payments (order_id, user_id, reference, authorization_url, amount, status, raw_response)
             VALUES (:order_id, :user_id, :reference, :authorization_url, :amount, :status, :raw_response)'
        );
        $stmt->execute([
            ':order_id' => $orderId,
            ':user_id' => $userId,
            ':reference' => $reference,
            ':authorization_url' => $response['data']['authorization_url'],
            ':amount' => $order['total'],
            ':status' => 'Initialized',
            ':raw_response' => json_encode($response),
        ]);

        return ['reference' => $reference, 'authorization_url' => $response['data']['authorization_url']];
    }

    public function verify(string $reference): array
    {
        $response = $this->paystack('https://api.paystack.co/transaction/verify/' . rawurlencode($reference), 'GET');
        $status = $response['data']['status'] ?? 'failed';
        $gatewayResponse = $response['data']['gateway_response'] ?? null;

        $stmt = $this->db->prepare('SELECT * FROM payments WHERE reference = :reference LIMIT 1');
        $stmt->execute([':reference' => $reference]);
        $payment = $stmt->fetch();
        if (!$payment) {
            Response::error('Payment reference not found.', 404);
        }

        $paid = ($response['status'] ?? false) && $status === 'success';
        $update = $this->db->prepare(
            'UPDATE payments SET status = :status, gateway_response = :gateway_response, paid_at = :paid_at, raw_response = :raw_response WHERE reference = :reference'
        );
        $update->execute([
            ':status' => $paid ? 'Success' : 'Failed',
            ':gateway_response' => $gatewayResponse,
            ':paid_at' => $paid ? date('Y-m-d H:i:s') : null,
            ':raw_response' => json_encode($response),
            ':reference' => $reference,
        ]);

        if ($paid) {
            (new Order())->markPaid((int) $payment['order_id']);
            $this->sendPaymentConfirmation((int) $payment['order_id'], $payment);
        }

        return ['paid' => $paid, 'reference' => $reference, 'order_id' => (int) $payment['order_id'], 'gateway_response' => $gatewayResponse];
    }

    public function all(): array
    {
        return $this->db->query('SELECT p.*, o.order_number FROM payments p JOIN orders o ON o.id = p.order_id ORDER BY p.created_at DESC')->fetchAll();
    }

    private function paystack(string $url, string $method, array $payload = []): array
    {
        $config = require __DIR__ . '/../config/config.php';
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $config['paystack']['secret_key'],
                'Content-Type: application/json',
            ],
        ]);
        if ($method === 'POST') {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        }
        $raw = curl_exec($ch);
        if ($raw === false) {
            Response::error('Could not connect to Paystack.', 502, ['curl' => curl_error($ch)]);
        }
        curl_close($ch);
        return json_decode($raw, true) ?: ['status' => false, 'message' => 'Invalid Paystack response.'];
    }

    private function sendPaymentConfirmation(int $orderId, array $payment): void
    {
        try {
            $stmt = $this->db->prepare(
                'SELECT o.*, u.first_name, u.last_name, u.email
                 FROM orders o
                 JOIN users u ON u.id = o.user_id
                 WHERE o.id = :id LIMIT 1'
            );
            $stmt->execute([':id' => $orderId]);
            $row = $stmt->fetch();

            if (!$row) {
                return;
            }

            $user = ['first_name' => $row['first_name'], 'last_name' => $row['last_name'], 'email' => $row['email']];
            MailService::paymentConfirmation($user, $row, $payment);
        } catch (Throwable $e) {
            error_log('Payment confirmation email failed: ' . $e->getMessage());
        }
    }
}
