<?php

class MailService
{
    public static function passwordReset(string $email, string $name, string $link): bool
    {
        $appName = (require __DIR__ . '/../config/config.php')['app_name'];
        $html = "<h2>Password reset request</h2><p>Hello {$name},</p><p>Use the secure link below to reset your {$appName} password.</p><p><a href=\"{$link}\">Reset password</a></p><p>This link expires in 60 minutes.</p>";
        return (new Mailer())->send($email, 'Reset your ' . $appName . ' password', $html);
    }

    public static function paymentConfirmation(array $user, array $order, array $payment): bool
    {
        $appName = (require __DIR__ . '/../config/config.php')['app_name'];
        $amount = number_format((float) $order['total'], 2);
        $name = trim(($user['first_name'] ?? '') . ' ' . ($user['last_name'] ?? ''));
        $html = "<h2>Payment confirmed</h2><p>Hello {$name},</p><p>Your payment for order <strong>{$order['order_number']}</strong> has been confirmed.</p><p>Amount: <strong>NGN {$amount}</strong></p><p>Reference: {$payment['reference']}</p>";
        return (new Mailer())->send($user['email'], 'Payment confirmed - ' . $appName, $html);
    }
}
